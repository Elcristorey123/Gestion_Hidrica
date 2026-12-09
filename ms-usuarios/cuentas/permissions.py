from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import Usuario


class EsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.rol == Usuario.Rol.ADMIN


class EsAdminOSoloLectura(BasePermission):
    """Cualquier usuario autenticado puede leer; solo el ADMIN puede crear, editar o borrar."""

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if request.method in SAFE_METHODS:
            return True
        return request.user.rol == Usuario.Rol.ADMIN