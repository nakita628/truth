import { Schema } from 'effect'

export const ProductSchema = Schema.Struct({
  id: Schema.Number.check(Schema.isInt()).annotate({
    description: 'The unique identifier for a product',
  }),
  name: Schema.String.annotate({ description: 'Name of the product' }),
  price: Schema.Number.check(Schema.isGreaterThan(0)),
  tags: Schema.optionalKey(Schema.Array(Schema.String)),
  dimensions: Schema.optionalKey(
    Schema.Struct({ length: Schema.Number, width: Schema.Number, height: Schema.Number }),
  ),
  warehouseLocation: Schema.optionalKey(
    Schema.String.annotate({ description: 'Coordinates of the warehouse' }),
  ),
})
