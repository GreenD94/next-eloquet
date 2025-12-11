import { Model, Field } from '../../src';

export class Magazine extends Model {
  static collection = 'magazines';
  
  static fields = {
    title: Field.string().required().min(1),
    description: Field.string().optional(),
    price: Field.number().required().min(0),
    publishedAt: Field.date().required(),
    createdAt: Field.date().required(),
  };
}

