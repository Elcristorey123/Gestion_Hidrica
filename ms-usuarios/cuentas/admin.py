from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Usuario, Regante


@admin.register(Usuario)
class UsuarioAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("Datos del sistema", {"fields": ("rol", "dni", "telefono")}),)
    list_display = ("username", "email", "rol", "is_active")


admin.site.register(Regante)