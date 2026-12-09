from django.db import transaction
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Regante, Usuario


class UsuarioSerializer(serializers.ModelSerializer):
    regante_id = serializers.SerializerMethodField()

    class Meta:
        model = Usuario
        fields = ["id", "username", "email", "first_name", "last_name", "rol", "dni", "telefono", "regante_id"]

    def get_regante_id(self, obj):
        regante = getattr(obj, "regante", None)
        return regante.id if regante else None


class TokenConRolSerializer(TokenObtainPairSerializer):
    """Agrega rol y regante_id al JWT (ms-turnos los lee sin consultar la BD)."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        regante = getattr(user, "regante", None)
        token["username"] = user.username
        token["rol"] = user.rol
        token["regante_id"] = regante.id if regante else None
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data["usuario"] = UsuarioSerializer(self.user).data
        return data


class ReganteSerializer(serializers.ModelSerializer):
    """Crea el Usuario (rol REGANTE) y el Regante en una sola operación."""

    username = serializers.CharField(source="usuario.username")
    email = serializers.EmailField(source="usuario.email", required=False, allow_blank=True)
    dni = serializers.CharField(source="usuario.dni", required=False, allow_blank=True, allow_null=True)
    telefono = serializers.CharField(source="usuario.telefono", required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, required=False, min_length=8)
    total_parcelas = serializers.IntegerField(source="parcelas.count", read_only=True)

    class Meta:
        model = Regante
        fields = [
            "id", "codigo_padron", "nombre_completo", "estado", "fecha_registro",
            "username", "email", "dni", "telefono", "password", "total_parcelas",
        ]
        read_only_fields = ["fecha_registro"]

    def validate_username(self, value):
        qs = Usuario.objects.filter(username=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.usuario_id)
        if qs.exists():
            raise serializers.ValidationError("Este nombre de usuario ya existe.")
        return value

    def validate(self, attrs):
        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError({"password": "Es obligatoria al crear un regante."})
        datos_usuario = attrs.get("usuario", {})
        if datos_usuario.get("dni") == "":
            datos_usuario["dni"] = None
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        datos_usuario = validated_data.pop("usuario")
        password = validated_data.pop("password")
        usuario = Usuario(rol=Usuario.Rol.REGANTE, **datos_usuario)
        usuario.set_password(password)
        usuario.save()
        return Regante.objects.create(usuario=usuario, **validated_data)

    @transaction.atomic
    def update(self, instance, validated_data):
        datos_usuario = validated_data.pop("usuario", {})
        password = validated_data.pop("password", None)
        usuario = instance.usuario
        for campo, valor in datos_usuario.items():
            setattr(usuario, campo, valor)
        if password:
            usuario.set_password(password)
        usuario.save()
        return super().update(instance, validated_data)