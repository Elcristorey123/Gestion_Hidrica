from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.db import models


class Usuario(AbstractUser):
    class Rol(models.TextChoices):
        ADMIN = "ADMIN", "Administrador (Junta)"
        TOMERO = "TOMERO", "Tomero / Operador"
        REGANTE = "REGANTE", "Regante"

    rol = models.CharField(max_length=10, choices=Rol.choices, default=Rol.REGANTE)
    dni = models.CharField(max_length=8, unique=True, null=True, blank=True)
    telefono = models.CharField(max_length=15, blank=True)

    def __str__(self):
        return f"{self.username} ({self.rol})"


class Regante(models.Model):
    class Estado(models.TextChoices):
        ACTIVO = "ACTIVO", "Activo"
        MOROSO = "MOROSO", "Moroso"

    usuario = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="regante")
    codigo_padron = models.CharField(max_length=20, unique=True)
    nombre_completo = models.CharField(max_length=150)
    estado = models.CharField(max_length=10, choices=Estado.choices, default=Estado.ACTIVO)
    fecha_registro = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.codigo_padron} - {self.nombre_completo}"