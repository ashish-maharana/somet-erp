"use client";

import { Plus, RotateCcwKey } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent, ModalHeader, ModalTrigger } from "@/components/ui/modal";
import { ResetPasswordForm } from "@/modules/team/reset-password-form";
import { TeamMemberForm } from "@/modules/team/team-form";

export function TeamHeaderActions() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Modal>
        <ModalTrigger>
          <Button><Plus size={16} />Create member</Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader title="Create team member" description="Provision a new ERP user." />
          <ModalBody>
            <TeamMemberForm />
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal>
        <ModalTrigger>
          <Button variant="secondary"><RotateCcwKey size={16} />Password reset</Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader title="Generate reset link" description="Create a secure password reset link." />
          <ModalBody>
            <ResetPasswordForm />
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}
