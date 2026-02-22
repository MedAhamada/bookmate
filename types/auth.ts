import {
  Session as BaseSession,
  User as BaseUser,
} from '@supabase/supabase-js';

export interface User extends BaseUser {
  // Add any additional properties you want to include in the User type
}

export interface Session extends BaseSession {
  // Add any additional properties you want to include in the Session type
}
