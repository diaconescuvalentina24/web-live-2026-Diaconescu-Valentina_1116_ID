export function normalizeContract(operation, legacyResult) {
  if (operation === 'list') {
    return {
      ...legacyResult,
      headers: {
        ...legacyResult.headers,
        'content-type': 'application/json; charset=utf-8',
      },
    };
  }

  if (operation === 'missing') {
    return {
      status: 404,
      headers: {},
      body: {
        error: {
          code: 'clue_not_found',
          message: 'Indiciul nu a fost găsit',
        },
      },
    };
  }

  return legacyResult;
}
