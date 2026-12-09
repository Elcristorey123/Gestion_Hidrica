from django.db.models import ProtectedError
from rest_framework import status
from rest_framework.response import Response


class ProtegerBorradoMixin:
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "No se puede eliminar: tiene registros asociados.", "code": "EN_USO"},
                status=status.HTTP_409_CONFLICT,
            )