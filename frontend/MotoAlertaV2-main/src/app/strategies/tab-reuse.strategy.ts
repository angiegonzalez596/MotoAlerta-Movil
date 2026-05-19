import {
  ActivatedRouteSnapshot,
  DetachedRouteHandle,
  RouteReuseStrategy
} from '@angular/router';

const TAB_PATHS = new Set(['home', 'alertas', 'moto', 'profile']);

function tabKey(route: ActivatedRouteSnapshot): string | null {
  const path = route.routeConfig?.path;
  return path && TAB_PATHS.has(path) ? path : null;
}

/** Mantiene en memoria las 4 pestañas principales al cambiar de sección. */
export class TabReuseStrategy implements RouteReuseStrategy {
  private readonly handles = new Map<string, DetachedRouteHandle>();

  shouldDetach(route: ActivatedRouteSnapshot): boolean {
    return tabKey(route) !== null;
  }

  store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle): void {
    const key = tabKey(route);
    if (key) {
      this.handles.set(key, handle);
    }
  }

  shouldAttach(route: ActivatedRouteSnapshot): boolean {
    const key = tabKey(route);
    return key ? this.handles.has(key) : false;
  }

  retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
    const key = tabKey(route);
    return key ? this.handles.get(key) ?? null : null;
  }

  shouldReuseRoute(
    future: ActivatedRouteSnapshot,
    curr: ActivatedRouteSnapshot
  ): boolean {
    return future.routeConfig === curr.routeConfig;
  }
}
