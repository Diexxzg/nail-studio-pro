import React, { createContext, useContext } from 'react';
import type { CatalogoRepository, CitaRepository, ClientaRepository, ImagenStorage, PagoGateway } from '@/domain/repositories';
import { catalogoRepo, citaRepo, clientaRepo } from './supabase/repositories';
import { pagoGateway } from './stripe/gateway';
import { imagenStorage } from './storage/imagenes';

export interface Container {
  citas: CitaRepository; clientas: ClientaRepository; catalogo: CatalogoRepository;
  pagos: PagoGateway; imagenes: ImagenStorage;
}
const real: Container = { citas: citaRepo, clientas: clientaRepo, catalogo: catalogoRepo, pagos: pagoGateway, imagenes: imagenStorage };
const Ctx = createContext<Container>(real);

export const ContainerProvider = ({ value = real, children }: { value?: Container; children: React.ReactNode }) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);
export const useContainer = () => useContext(Ctx);
