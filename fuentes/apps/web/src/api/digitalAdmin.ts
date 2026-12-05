// Hooks de la pantalla 20 · Biblioteca digital (administrador). Rutas reales.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { GenerarAudiolibro, PanelDigital, PublicarTexto, TextoPublicado, TrabajoAudiolibro, TrabajoCreado } from '@muchotexto/shared';
import { pedir } from './cliente';

export function usePanelDigital() {
  return useQuery({ queryKey: ['admin', 'digital'], queryFn: () => pedir<PanelDigital>('/admin/digital') });
}

export function useGenerarAudiolibro(libroId: number) {
  return useMutation({
    mutationFn: (datos: GenerarAudiolibro) =>
      pedir<TrabajoCreado>(`/admin/libros/${libroId}/audiolibro/generar`, { method: 'POST', body: JSON.stringify(datos) }),
  });
}

// RF-20.4 Consulta el progreso cada 2 segundos hasta que termine.
export function useTrabajo(trabajoId: string | null) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: ['admin', 'trabajo', trabajoId],
    queryFn: async () => {
      const t = await pedir<TrabajoAudiolibro>(`/admin/audiolibros/trabajos/${trabajoId}`);
      if (t.estado === 'LISTO') await qc.invalidateQueries({ queryKey: ['admin', 'digital'] });
      return t;
    },
    enabled: !!trabajoId,
    refetchInterval: (q) => (q.state.data && ['LISTO', 'ERROR'].includes(q.state.data.estado) ? false : 2000),
  });
}

// RF-20.5 Retirar contenido (dbo.sp_retirar_recurso_digital).
export function useRetirarRecurso() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (recursoId: number) => pedir<unknown>(`/admin/recursos-digitales/${recursoId}/retirar`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'digital'] }),
  });
}

// RF-20.2 Subir o reemplazar el texto (dbo.sp_publicar_texto_digital).
export function usePublicarTexto(libroId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: PublicarTexto) =>
      pedir<TextoPublicado>(`/admin/libros/${libroId}/texto`, { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'digital'] }),
  });
}
