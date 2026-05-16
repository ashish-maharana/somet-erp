"use client";

import { RotateCcw } from "lucide-react";
import { restoreInquirySubmit, restoreProjectSubmit } from "@/app/actions/archive";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent, ModalHeader, ModalTrigger } from "@/components/ui/modal";

export function RestoreInquiryAction({ inquiryId }: { inquiryId: string }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="secondary"><RotateCcw size={14} />Restore</Button>
      </ModalTrigger>
      <ModalContent className="max-w-md">
        <ModalHeader title="Restore inquiry" description="Move this inquiry back to New Inquiry stage." />
        <ModalBody>
          <form action={restoreInquirySubmit} className="flex justify-end">
            <input type="hidden" name="inquiryId" value={inquiryId} />
            <Button>Restore inquiry</Button>
          </form>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

export function RestoreProjectAction({ projectId }: { projectId: string }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="secondary"><RotateCcw size={14} />Restore</Button>
      </ModalTrigger>
      <ModalContent className="max-w-md">
        <ModalHeader title="Restore project" description="Move this project back to active operations." />
        <ModalBody>
          <form action={restoreProjectSubmit} className="flex justify-end">
            <input type="hidden" name="projectId" value={projectId} />
            <Button>Restore project</Button>
          </form>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
