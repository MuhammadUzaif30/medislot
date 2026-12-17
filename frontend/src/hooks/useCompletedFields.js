import { useWatch } from 'react-hook-form';

/**
 * Which fields already hold a valid value, whether or not they have been touched.
 *
 * @param {import('react-hook-form').Control} control
 * @param {Record<string, import('zod').ZodType>} rules one schema per field
 */
export function useCompletedFields(control, rules) {
  const names = Object.keys(rules);
  const values = useWatch({ control, name: names });
  return names.map((name, i) => rules[name].safeParse(values[i]).success);
}
