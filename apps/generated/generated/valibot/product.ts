import * as v from 'valibot'

export const ProductSchema = v.object({
  id: v.pipe(v.pipe(v.number(), v.integer()), v.description('The unique identifier for a product')),
  name: v.pipe(v.string(), v.description('Name of the product')),
  price: v.pipe(v.number(), v.gtValue(0)),
  tags: v.exactOptional(v.array(v.string())),
  dimensions: v.exactOptional(
    v.object({ length: v.number(), width: v.number(), height: v.number() }),
  ),
  warehouseLocation: v.exactOptional(
    v.pipe(v.string(), v.description('Coordinates of the warehouse')),
  ),
})
