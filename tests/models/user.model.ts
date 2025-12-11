import { Model, Field } from '../../src';

export class User extends Model {
  static collection = 'users';
  
  static fields = {
    email: Field.string().required().email(),
    name: Field.string().required().min(2),
    createdAt: Field.date().required(),
  };
}

