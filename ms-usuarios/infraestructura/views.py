from rest_framework import viewsets

from cuentas.mixins import ProtegerBorradoMixin
from cuentas.models import Usuario
from cuentas.permissions import EsAdminOSoloLectura
from .filters import CanalFilter, ParcelaFilter
from .models import Canal, Parcela
from .serializers import CanalSerializer, ParcelaSerializer


class CanalViewSet(ProtegerBorradoMixin, viewsets.ModelViewSet):
    queryset = Canal.objects.select_related("canal_padre").order_by("nombre")
    serializer_class = CanalSerializer
    permission_classes = [EsAdminOSoloLectura]
    filterset_class = CanalFilter


class ParcelaViewSet(ProtegerBorradoMixin, viewsets.ModelViewSet):
    serializer_class = ParcelaSerializer
    permission_classes = [EsAdminOSoloLectura]
    filterset_class = ParcelaFilter

    def get_queryset(self):
        qs = Parcela.objects.select_related("canal", "regante").order_by("codigo")
        if self.request.user.rol == Usuario.Rol.REGANTE:
            qs = qs.filter(regante__usuario=self.request.user)  # solo sus parcelas
        return qs