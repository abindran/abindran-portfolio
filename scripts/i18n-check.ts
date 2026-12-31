import { AST_NODE_TYPES, ESLintUtils, type TSESLint, type TSESTree } from '@typescript-eslint/utils';

type MessageId = 'unusedExclusion' | 'untranslated';

interface Finding {
  line: number;
  node: TSESTree.Node;
  text: string;
}

const textAttributes = new Set(['alt', 'aria-description', 'aria-label', 'aria-placeholder', 'aria-roledescription', 'aria-valuetext', 'label', 'placeholder', 'set:text', 'title']);
const codeAttributes = new Set(['class', 'class:list', 'style']);
const codeElements = new Set(['script', 'style']);
const attributeSearchEnds = new Set<AST_NODE_TYPES>([AST_NODE_TYPES.JSXAttribute, AST_NODE_TYPES.JSXElement, AST_NODE_TYPES.Program]);
const transparentParents = new Set<AST_NODE_TYPES>([AST_NODE_TYPES.ConditionalExpression, AST_NODE_TYPES.LogicalExpression, AST_NODE_TYPES.TemplateLiteral]);
const ignoredParents = new Set<AST_NODE_TYPES>([AST_NODE_TYPES.ExportAllDeclaration, AST_NODE_TYPES.ExportNamedDeclaration, AST_NODE_TYPES.ImportDeclaration, AST_NODE_TYPES.ImportExpression, AST_NODE_TYPES.MemberExpression, AST_NODE_TYPES.TSLiteralType]);

const hasLetter = (text: string): boolean => /\p{L}/u.test(text);

const looksLikeProse = (text: string): boolean => /^\s*\p{Lu}\p{Ll}/u.test(text) || /\p{L}\s+\p{L}/u.test(text);

const nameOf = (name: TSESTree.JSXAttribute['name'] | TSESTree.JSXTagNameExpression): string => {
  if (name.type === AST_NODE_TYPES.JSXIdentifier) {
    return name.name;
  }

  return name.type === AST_NODE_TYPES.JSXNamespacedName ? `${name.namespace.name}:${name.name.name}` : 'Component';
};

const findAttribute = (node: TSESTree.Node): TSESTree.JSXAttribute | undefined => {
  let current: TSESTree.Node | undefined = node.parent;

  while (current !== undefined && !attributeSearchEnds.has(current.type)) {
    current = current.parent;
  }

  return current?.type === AST_NODE_TYPES.JSXAttribute ? current : undefined;
};

const isUntranslatedAttribute = (attribute: TSESTree.JSXAttribute, text: string): boolean => {
  const name = nameOf(attribute.name);

  if (textAttributes.has(name)) {
    return hasLetter(text);
  }

  const isComponent = /^\p{Lu}/u.test(nameOf(attribute.parent.name));

  return (name === 'content' || (isComponent && !codeAttributes.has(name))) && looksLikeProse(text);
};

const isErrorMessage = (parent: TSESTree.Node): boolean => parent.type === AST_NODE_TYPES.NewExpression && parent.callee.type === AST_NODE_TYPES.Identifier && parent.callee.name.endsWith('Error');

const isInternal = (node: TSESTree.Node, parent: TSESTree.Node): boolean => ignoredParents.has(parent.type) || isErrorMessage(parent) || (parent.type === AST_NODE_TYPES.Property && parent.key === node) || (parent.type === AST_NODE_TYPES.BinaryExpression && parent.operator !== '+');

const findUsage = (node: TSESTree.Node): TSESTree.Node | undefined => {
  let parent = node.parent;

  while (parent !== undefined && transparentParents.has(parent.type)) {
    parent = parent.parent;
  }

  return parent;
};

const isUntranslatedString = (node: TSESTree.Node, text: string): boolean => {
  const usage = findUsage(node);

  if (usage === undefined || (node.parent !== undefined && isInternal(node, node.parent)) || isInternal(node, usage)) {
    return false;
  }

  const attribute = findAttribute(node);

  if (attribute !== undefined) {
    return isUntranslatedAttribute(attribute, text);
  }

  return usage.type === AST_NODE_TYPES.JSXExpressionContainer ? hasLetter(text) : looksLikeProse(text);
};

const isUntranslatedMarkup = (node: TSESTree.JSXText): boolean => hasLetter(node.value) && !(node.parent.type === AST_NODE_TYPES.JSXElement && codeElements.has(nameOf(node.parent.openingElement.name)));

const findExcludedLine = (comment: TSESTree.Comment, lines: readonly string[]): number => {
  const { start, end } = comment.loc;
  const before = (lines[start.line - 1] ?? '').slice(0, start.column);
  const after = (lines[end.line - 1] ?? '').slice(end.column);
  const standsAlone = /^\s*\{?\s*$/.test(before) && /^\s*\}?\s*$/.test(after);

  return standsAlone ? end.line + 1 : end.line;
};

const createListener = (context: Readonly<TSESLint.RuleContext<MessageId, []>>): TSESLint.RuleListener => {
  const findings: Finding[] = [];

  const add = (node: TSESTree.Node, text: string): void => {
    const leadingLines = text.slice(0, text.length - text.trimStart().length).split('\n').length - 1;

    findings.push({ line: node.loc.start.line + leadingLines, node, text: text.trim().replaceAll(/\s+/g, ' ') });
  };

  return {
    'JSXText': (node): void => {
      if (isUntranslatedMarkup(node)) {
        add(node, node.value);
      }
    },
    'Literal': (node): void => {
      if (typeof node.value === 'string' && isUntranslatedString(node, node.value)) {
        add(node, node.value);
      }
    },
    'TemplateElement': (node): void => {
      const text = node.value.cooked ?? node.value.raw;

      if (isUntranslatedString(node, text)) {
        add(node, text);
      }
    },
    'Program:exit': (): void => {
      const exclusions = context.sourceCode.getAllComments().filter((comment) => comment.value.trim() === 'No I18N');
      const excludedLines = new Set(exclusions.map((comment) => findExcludedLine(comment, context.sourceCode.lines)));
      const foundLines = new Set(findings.map((finding) => finding.line));

      for (const { line, node, text } of findings.filter((finding) => !excludedLines.has(finding.line))) {
        context.report({ loc: { start: line === node.loc.start.line ? node.loc.start : { line, column: 0 }, end: node.loc.end }, messageId: 'untranslated', data: { text } });
      }

      for (const comment of exclusions.filter((exclusion) => !foundLines.has(findExcludedLine(exclusion, context.sourceCode.lines)))) {
        context.report({ loc: comment.loc, messageId: 'unusedExclusion' });
      }
    },
  };
};

const i18nCheck = ESLintUtils.RuleCreator.withoutDocs<[], MessageId>({
  meta: {
    type: 'problem',
    docs: { description: 'Require visible text to come from the dictionaries.' },
    messages: {
      unusedExclusion: 'Remove this "No I18N" comment. It excludes nothing.',
      untranslated: 'Move "{{text}}" to the dictionaries in src/i18n/, or mark it with a "No I18N" comment if it must not be translated.',
    },
    schema: [],
  },
  create: createListener,
});

const plugin = { meta: { name: 'i18n' }, rules: { 'i18n-check': i18nCheck } };

/** The part of the plugin's type that both ESLint and typescript-eslint accept. */
export interface CompatiblePlugin {
  meta: { name: string };
}

/** ESLint plugin whose `i18n-check` rule reports visible text missing from the dictionaries in `src/i18n/`. A `No I18N` comment on the same line, or alone on the line above, excludes a line. */
export const i18nPlugin: CompatiblePlugin = plugin;
