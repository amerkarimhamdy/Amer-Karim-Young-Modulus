# Amer Karim - Young Modulus

The elasticity of a stretched wire as a working page: the stress and the strain in it, its Young modulus,
the extension a load produces, the energy it stores, and the modulus read off a load against extension
table the way a practical gives it.

Every number on the page comes from `lib.js`, the same file the test suite runs.

## What it does

- **Stress, strain and the modulus**: from a force, a wire diameter, its length and its extension. The
  area comes from the diameter, the modulus is stress over strain, and the answer is quoted in GPa.
- **The extension under another load**: the same wire with a different force, given its modulus, which is
  the rearrangement most exam questions ask for.
- **Energy**: the elastic energy stored (half the force times the extension) and the energy per unit
  volume (half stress times strain), which is the area under the graph.
- **The modulus from a table**: paste the load and extension readings and it fits the straight line, giving
  the gradient in newtons per metre and the modulus from the gradient, the length and the area.
- Refusals: a zero or negative force, area, length or diameter, a table with fewer than two readings, a
  table whose extensions are all the same, and a table whose gradient is not positive all raise a clear
  message instead of a number.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - the calculations, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/young-modulus.test.mjs` - the suite.

## License

MIT, Amer Karim.