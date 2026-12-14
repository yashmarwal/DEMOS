# Photos for the samples

Put real photos for a sample in a folder named after its slug, for example
`public/demos/textile-wholesaler/hero.jpg`, then point a picture at it in that sample's config:

```ts
picture: { art: { ... }, src: "/demos/textile-wholesaler/hero.jpg", alt: "Fabric rolls" }
```

Without `src`, the built-in illustration is shown. Use photos you own or have the rights to,
and keep each under about 300 KB.
