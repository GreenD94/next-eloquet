import { z } from 'zod';

/**
 * Field type
 */
export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object';

/**
 * Field definition
 */
export interface FieldDefinition {
  type: FieldType;
  required: boolean;
  validation?: z.ZodSchema;
  defaultValue?: any;
  arrayItemType?: FieldType;
}

/**
 * Base field builder class
 */
abstract class BaseFieldBuilder {
  protected definition: Partial<FieldDefinition> = {};

  required(): this {
    this.definition.required = true;
    return this;
  }

  optional(): this {
    this.definition.required = false;
    return this;
  }

  default(value: any): this {
    this.definition.defaultValue = value;
    return this;
  }

  build(): FieldDefinition {
    return this.definition as FieldDefinition;
  }
}

/**
 * String field builder
 */
export class StringFieldBuilder extends BaseFieldBuilder {
  constructor() {
    super();
    this.definition.type = 'string';
    this.definition.required = false;
  }

  min(length: number): this {
    let schema = this.definition.validation as z.ZodString | undefined;
    if (!schema) {
      schema = z.string();
    }
    this.definition.validation = schema.min(length);
    return this;
  }

  max(length: number): this {
    let schema = this.definition.validation as z.ZodString | undefined;
    if (!schema) {
      schema = z.string();
    }
    this.definition.validation = schema.max(length);
    return this;
  }

  email(): this {
    let schema = this.definition.validation as z.ZodString | undefined;
    if (!schema) {
      schema = z.string();
    }
    this.definition.validation = schema.email();
    return this;
  }

  url(): this {
    let schema = this.definition.validation as z.ZodString | undefined;
    if (!schema) {
      schema = z.string();
    }
    this.definition.validation = schema.url();
    return this;
  }

  regex(pattern: RegExp): this {
    let schema = this.definition.validation as z.ZodString | undefined;
    if (!schema) {
      schema = z.string();
    }
    this.definition.validation = schema.regex(pattern);
    return this;
  }
}

/**
 * Number field builder
 */
export class NumberFieldBuilder extends BaseFieldBuilder {
  constructor() {
    super();
    this.definition.type = 'number';
    this.definition.required = false;
  }

  min(value: number): this {
    let schema = this.definition.validation as z.ZodNumber | undefined;
    if (!schema) {
      schema = z.number();
    }
    this.definition.validation = schema.min(value);
    return this;
  }

  max(value: number): this {
    let schema = this.definition.validation as z.ZodNumber | undefined;
    if (!schema) {
      schema = z.number();
    }
    this.definition.validation = schema.max(value);
    return this;
  }

  int(): this {
    let schema = this.definition.validation as z.ZodNumber | undefined;
    if (!schema) {
      schema = z.number();
    }
    this.definition.validation = schema.int();
    return this;
  }

  positive(): this {
    let schema = this.definition.validation as z.ZodNumber | undefined;
    if (!schema) {
      schema = z.number();
    }
    this.definition.validation = schema.positive();
    return this;
  }
}

/**
 * Boolean field builder
 */
export class BooleanFieldBuilder extends BaseFieldBuilder {
  constructor() {
    super();
    this.definition.type = 'boolean';
    this.definition.required = false;
  }
}

/**
 * Date field builder
 */
export class DateFieldBuilder extends BaseFieldBuilder {
  constructor() {
    super();
    this.definition.type = 'date';
    this.definition.required = false;
  }
}

/**
 * Array field builder
 */
export class ArrayFieldBuilder extends BaseFieldBuilder {
  constructor(itemType: FieldType = 'string') {
    super();
    this.definition.type = 'array';
    this.definition.required = false;
    this.definition.arrayItemType = itemType;
  }

  min(length: number): this {
    let schema = this.definition.validation as z.ZodArray<any> | undefined;
    if (!schema) {
      schema = z.array(z.any());
    }
    this.definition.validation = schema.min(length);
    return this;
  }

  max(length: number): this {
    let schema = this.definition.validation as z.ZodArray<any> | undefined;
    if (!schema) {
      schema = z.array(z.any());
    }
    this.definition.validation = schema.max(length);
    return this;
  }
}

/**
 * Object field builder
 */
export class ObjectFieldBuilder extends BaseFieldBuilder {
  constructor() {
    super();
    this.definition.type = 'object';
    this.definition.required = false;
  }
}

/**
 * Field factory
 */
export class Field {
  static string(): StringFieldBuilder {
    return new StringFieldBuilder();
  }

  static number(): NumberFieldBuilder {
    return new NumberFieldBuilder();
  }

  static boolean(): BooleanFieldBuilder {
    return new BooleanFieldBuilder();
  }

  static date(): DateFieldBuilder {
    return new DateFieldBuilder();
  }

  static array(itemType: FieldType = 'string'): ArrayFieldBuilder {
    return new ArrayFieldBuilder(itemType);
  }

  static object(): ObjectFieldBuilder {
    return new ObjectFieldBuilder();
  }
}

