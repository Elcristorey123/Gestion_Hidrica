from rest_framework.routers import DefaultRouter

from .views import CanalViewSet, ParcelaViewSet

router = DefaultRouter()
router.register("canales", CanalViewSet, basename="canal")
router.register("parcelas", ParcelaViewSet, basename="parcela")

urlpatterns = router.urls