"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent, ModalHeader, ModalTrigger } from "@/components/ui/modal";
import { SiteVisitForm } from "@/modules/visits/visit-form";

export function CreateVisitModal({ projectOptions }: { projectOptions: { id: string; label: string }[] }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button><Plus size={16} />Log visit</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader title="Log visit" description="Create a new site visit record." />
        <ModalBody>
          <SiteVisitForm projectOptions={projectOptions} />
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
