from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .mixins import ProtegerBorradoMixin
from .models import Regante, Usuario
from .permissions import EsAdminOSoloLectura
from .serializers import ReganteSerializer, TokenConRolSerializer, UsuarioSerializer


class LoginView(TokenObtainPairView):
    serializer_class = TokenConRolSerializer


class MeView(APIView):
    def get(self, request):
        return Response(UsuarioSerializer(request.user).data)


class ReganteViewSet(ProtegerBorradoMixin, viewsets.ModelViewSet):
    serializer_class = ReganteSerializer
    permission_classes = [EsAdminOSoloLectura]
    filterset_fields = ["estado"]

    def get_queryset(self):
        qs = Regante.objects.select_related("usuario").order_by("codigo_padron")
        if self.request.user.rol == Usuario.Rol.REGANTE:
            qs = qs.filter(usuario=self.request.user)  # un regante solo se ve a sí mismo
        return qs

    def perform_destroy(self, instance):
        instance.usuario.delete()  # al borrar el usuario se borra también el regante (CASCADE)