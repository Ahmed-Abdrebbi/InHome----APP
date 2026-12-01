const AppError = require('../utils/AppError');

/**
 * Role guard. Role 'BOTH' satisfies both 'CLIENT' and 'WORKER'.
 */
function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      throw new AppError('Authentification requise.', 401);
    }

    const userRole = req.user.role;
    const isAllowed =
      allowedRoles.includes(userRole) ||
      (userRole === 'BOTH' &&
        (allowedRoles.includes('CLIENT') || allowedRoles.includes('WORKER')));

    if (!isAllowed) {
      throw new AppError('Accès refusé pour ce rôle.', 403);
    }

    next();
  };
}

module.exports = requireRole;
