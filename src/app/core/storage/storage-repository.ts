import { AppState } from '../models';

/** Onde o estado do app é guardado. Trocar a implementação não mexe nos services. */
export abstract class StorageRepository {
  abstract load(): AppState;
  abstract save(state: AppState): void;
}
