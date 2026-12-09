from django.db import models


class Canal(models.Model):
    class Tipo(models.TextChoices):
        PRINCIPAL = "PRINCIPAL", "Principal"
        LATERAL = "LATERAL", "Lateral"
        SUBLATERAL = "SUBLATERAL", "Sublateral"

    nombre = models.CharField(max_length=100, unique=True)
    tipo = models.CharField(max_length=12, choices=Tipo.choices)
    canal_padre = models.ForeignKey("self", null=True, blank=True, on_delete=models.PROTECT, related_name="subcanales")
    caudal_max_lps = models.DecimalField(max_digits=8, decimal_places=2, help_text="Caudal máximo en l/s")
    activo = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.nombre} ({self.caudal_max_lps} l/s)"


class Parcela(models.Model):
    codigo = models.CharField(max_length=20, unique=True)
    regante = models.ForeignKey("cuentas.Regante", on_delete=models.PROTECT, related_name="parcelas")
    canal = models.ForeignKey(Canal, on_delete=models.PROTECT, related_name="parcelas")
    area_ha = models.DecimalField(max_digits=8, decimal_places=2)
    cultivo = models.CharField(max_length=60, blank=True)
    dotacion_horas_semana = models.DecimalField(max_digits=5, decimal_places=2, default=8)

    def __str__(self):
        return f"{self.codigo} - {self.regante.nombre_completo}"