"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent, ModalHeader, ModalTrigger } from "@/components/ui/modal";
import { ServiceRequestForm } from "@/modules/service/service-form";
import type { ClientOption } from "@/repositories/service";

export function CreateServiceRequestModal({
  projectOptions,
  clientOptions
}: {
  projectOptions: { id: string; label: string }[];
  clientOptions: ClientOption[];
}) {
  return (
    <Modal>
      <ModalTrigger>
        <Button><Plus size={16} />Create service request</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader title="Create service request" description="Capture a new after-sales issue." />
        <ModalBody>
          <ServiceRequestForm projectOptions={projectOptions} clientOptions={clientOptions} />
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
