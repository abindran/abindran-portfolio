# Add an illustration

`SDD/design/DESIGN.md` says when to use an illustration and how it must look. The drawings are in the package `@ant-design/hitu-assets`, version `0.0.0-alpha.1`. That package and `@ant-design/hitu` need React and are unfinished, so copy only the drawings you need:

1. Pick a drawing from the [file list](https://app.unpkg.com/@ant-design/hitu-assets@0.0.0-alpha.1/files/es). Names start with `Character_`, `Common_`, or `Background_`, such as `Common_Primary_Laptop`.
2. Download `https://unpkg.com/@ant-design/hitu-assets@0.0.0-alpha.1/es/<name>.js` and read it as text. NEVER run or import it.
3. Put the markup from its `HTML` string inside an `<svg>` with the `viewBox` from the same file, and save it as an SVG file in `src/assets/illustrations/`, named in kebab-case.
4. Replace its blues with CSS variables, such as `fill="var(--color-primary)"`. Its other colors may stay.
5. Keep the [HiTu license](https://github.com/ant-design/hitu/blob/master/LICENSE.md) text in the same folder. The MIT license requires it.
6. Import the SVG file as a component, so that it is part of the page and can read the CSS variables. An `<img>` cannot.
