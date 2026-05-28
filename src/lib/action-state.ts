export type FormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const INITIAL_FORM_STATE: FormState = {};
