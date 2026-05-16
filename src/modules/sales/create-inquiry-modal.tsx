"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent, ModalHeader, ModalTrigger } from "@/components/ui/modal";
import { InquiryForm } from "@/modules/sales/inquiry-form";

export function CreateInquiryModal() {
  return (
    <Modal>
      <ModalTrigger>
        <Button><Plus size={16} />Create inquiry</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader title="Create inquiry" description="Add a new sales inquiry." />
        <ModalBody>
          <InquiryForm />
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
