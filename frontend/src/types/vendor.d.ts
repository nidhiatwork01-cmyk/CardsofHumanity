/**
 * Vendor type declarations for packages whose exports field doesn't expose typings
 * correctly under "moduleResolution": "bundler".
 */

// @medusajs/medusa-js ships types at dist/index.d.ts but the package.json
// "exports" map omits them, so TypeScript can't auto-resolve them.
// This declaration satisfies the import; actual typings come from our own
// types/index.ts and the `as unknown as T` casts in lib/medusa.ts.
declare module '@medusajs/medusa-js' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Medusa: any
  export default Medusa
  export * from '@medusajs/medusa-js/dist/index'
}
