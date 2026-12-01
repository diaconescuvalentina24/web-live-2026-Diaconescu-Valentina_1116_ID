
export function compileRule(definition) {

  // Verificam daca regula este un obiect
  if (definition === null ||
      typeof definition !== 'object' ||
      Array.isArray(definition)) {
    throw new TypeError('Invalid rule definition');
  }

  const keys = Object.keys(definition);

  // Regula ALL - toate conditiile trebuie indeplinite
  if (keys.length === 1 && keys.includes('all')) {
    if (!Array.isArray(definition.all) ||
        definition.all.length === 0) {
      throw new TypeError('Invalid all rule');
    }

    const predicates = definition.all.map(compileRule);

    return (record) => predicates.every(
      (predicate) => predicate(record)
    );
  }

  // Regula ANY - cel putin o conditie trebuie indeplinita
  if (keys.length === 1 && keys.includes('any')) {
    if (!Array.isArray(definition.any) ||
        definition.any.length === 0) {
      throw new TypeError('Invalid any rule');
    }

    const predicates = definition.any.map(compileRule);

    return (record) => predicates.some(
      (predicate) => predicate(record)
    );
  }

  // Regula NOT - inversam rezultatul
  if (keys.length === 1 && keys.includes('not')) {
    const predicate = compileRule(definition.not);

    return (record) => !predicate(record);
  }

  // Verificam structura unei reguli simple
  if (keys.length !== 3 ||
      !keys.includes('field') ||
      !keys.includes('operator') ||
      !keys.includes('value')) {
    throw new TypeError('Invalid leaf rule');
  }

  const { field, operator, value } = definition;

  if (typeof field !== 'string' || field.trim() === '') {
    throw new TypeError('Invalid field');
  }

  // Alegem operatia de comparare
  switch (operator) {

    case 'equals':
      return (record) => record[field] === value;

    case 'atLeast':
      if (typeof value !== 'number' || Number.isNaN(value)) {
        throw new TypeError('Invalid numeric value');
      }

      return (record) =>
        typeof record[field] === 'number' &&
        record[field] >= value;

    case 'includes':
      return (record) =>
        Array.isArray(record[field]) &&
        record[field].includes(value);

    default:
      throw new TypeError('Unsupported operator');
  }
}


export function evaluateRecords(records, definition) {

  if (!Array.isArray(records)) {
    throw new TypeError('Records must be an array');
  }

  // Compilam regula o singura data
  const predicate = compileRule(definition);

  const matchedIds = [];
  const rejectedIds = [];

  // Verificam fiecare inregistrare
  for (const record of records) {
    if (predicate(record)) {
      matchedIds.push(record.id);
    } else {
      rejectedIds.push(record.id);
    }
  }

  return { matchedIds, rejectedIds };
}
