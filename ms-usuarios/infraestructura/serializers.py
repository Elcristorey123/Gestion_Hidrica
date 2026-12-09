from rest_framework import serializers

from cuentas.models import Regante
from .models import Canal, Parcela


class CanalResumenSerializer(serializers.ModelSerializer):
    class Meta:
        model = Canal
        fields = ["id", "nombre", "caudal_max_lps"]


class CanalSerializer(serializers.ModelSerializer):
    canal_padre_nombre = serializers.CharField(source="canal_padre.nombre", read_only=True, default=None)
    total_parcelas = serializers.IntegerField(source="parcelas.count", read_only=True)

    class Meta:
        model = Canal
        fields = ["id", "nombre", "tipo", "canal_padre", "canal_padre_nombre",
                  "caudal_max_lps", "activo", "total_parcelas"]

    def _valor(self, attrs, campo):
        return attrs[campo] if campo in attrs else getattr(self.instance, campo, None)

    def validate(self, attrs):
        tipo = self._valor(attrs, "tipo")
        padre = self._valor(attrs, "canal_padre")
        caudal = self._valor(attrs, "caudal_max_lps")

        if tipo == Canal.Tipo.PRINCIPAL and padre:
            raise serializers.ValidationError({"canal_padre": "Un canal principal no tiene canal padre."})
        if tipo != Canal.Tipo.PRINCIPAL and not padre:
            raise serializers.ValidationError({"canal_padre": "Los canales laterales y sublaterales requieren canal padre."})
        if padre and self.instance and padre.pk == self.instance.pk:
            raise serializers.ValidationError({"canal_padre": "Un canal no puede ser su propio padre."})
        if padre and caudal and caudal > padre.caudal_max_lps:
            raise serializers.ValidationError(
                {"caudal_max_lps": f"No puede superar el caudal del canal padre ({padre.caudal_max_lps} l/s)."}
            )
        return attrs


class ParcelaSerializer(serializers.ModelSerializer):
    canal = CanalResumenSerializer(read_only=True)
    canal_id = serializers.PrimaryKeyRelatedField(
        source="canal", queryset=Canal.objects.filter(activo=True), write_only=True
    )
    regante_id = serializers.PrimaryKeyRelatedField(source="regante", queryset=Regante.objects.all())
    regante_nombre = serializers.CharField(source="regante.nombre_completo", read_only=True)

    class Meta:
        model = Parcela
        fields = ["id", "codigo", "area_ha", "cultivo", "dotacion_horas_semana",
                  "regante_id", "regante_nombre", "canal", "canal_id"]

    def validate_area_ha(self, value):
        if value <= 0:
            raise serializers.ValidationError("El área debe ser mayor a 0.")
        return value

    def validate_dotacion_horas_semana(self, value):
        if not 0 < value <= 168:
            raise serializers.ValidationError("Debe estar entre 0 y 168 horas.")
        return value