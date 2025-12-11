import { registerModel } from '../../src';
import { User } from './user.model';
import { Magazine } from './magazine.model';
import { Subscription } from './subscription.model';

export function registerTestModels() {
  registerModel(User);
  registerModel(Magazine);
  registerModel(Subscription);
}

export { User, Magazine, Subscription };

