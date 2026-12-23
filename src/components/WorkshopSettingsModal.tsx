import React from 'react';
import { FormularioOficina } from './FormularioOficina';
import { Janela } from './Janela';

interface WorkshopSettingsModalProps {
  initialName: string;
  initialNeighborhood: string;
  onClose: () => void;
  onSave: (workshopName: string, neighborhood: string) => Promise<void>;
}

export const WorkshopSettingsModal: React.FC<WorkshopSettingsModalProps> = ({
  initialName,
  initialNeighborhood,
  onClose,
  onSave,
}) => (
  <Janela titulo="Minha oficina" onClose={onClose}>
    <div className="p-5">
      <FormularioOficina
        nomeInicial={initialName}
        bairroInicial={initialNeighborhood}
        rotuloSalvar="Salvar oficina"
        onSave={async (nome, bairro) => {
          await onSave(nome, bairro);
          onClose();
        }}
        extra={
          <button type="button" className="botao" onClick={onClose}>
            Cancelar
          </button>
        }
      />
    </div>
  </Janela>
);
