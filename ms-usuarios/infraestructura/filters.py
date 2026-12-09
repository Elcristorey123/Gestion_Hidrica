import django_filters

from .models import Canal, Parcela


class CanalFilter(django_filters.FilterSet):
    class Meta:
        model = Canal
        fields = ["tipo", "activo", "canal_padre"]


class ParcelaFilter(django_filters.FilterSet):
    class Meta:
        model = Parcela
        fields = ["canal", "regante", "cultivo"]