"use client";

import { ShieldCheck, UserCog } from "lucide-react";
import { assignRoleSubmit, setTeamMemberActiveSubmit } from "@/app/actions/team";
import { Button } from "@/components/ui/button";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { isUuid } from "@/lib/uuid";
import { Modal, ModalBody, ModalContent, ModalHeader, ModalTrigger } from "@/components/ui/modal";
import { RoleChipSelect } from "@/modules/team/role-chip-select";
import type { RoleKey } from "@/types/erp";

export function TeamRowActions({ userId, isActive, currentRoleKeys }: { userId: string; isActive: boolean; currentRoleKeys: RoleKey[] }) {
  if (!isUuid(userId)) {
    return <span className="text-xs text-amber-700 dark:text-amber-400">Team actions unavailable: invalid user ID</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Modal>
        <ModalTrigger>
          <Button variant="secondary">
            <ShieldCheck size={14} />
            {isActive ? "Deactivate" : "Activate"}
          </Button>
        </ModalTrigger>
        <ModalContent className="max-w-md">
          <ModalHeader title={isActive ? "Deactivate member" : "Activate member"} description="Confirm this status change." />
          <ModalBody>
            <form action={setTeamMemberActiveSubmit} className="space-y-3">
              <input type="hidden" name="userId" value={userId} />
              <input type="hidden" name="isActive" value={String(!isActive)} />
              <div className="flex justify-end">
                <FormSubmitButton variant="primary" idleLabel={isActive ? "Deactivate" : "Activate"} pendingLabel="Updating..." />
              </div>
            </form>
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal>
        <ModalTrigger>
          <Button variant="secondary"><UserCog size={14} />Set role</Button>
        </ModalTrigger>
        <ModalContent className="max-w-md">
          <ModalHeader title="Assign roles" description="Choose one or more roles to assign." />
          <ModalBody>
            <form action={assignRoleSubmit} className="space-y-3">
              <input type="hidden" name="userId" value={userId} />
              <RoleChipSelect name="roleKeys" defaultSelected={currentRoleKeys.length > 0 ? currentRoleKeys : ["sales"]} />
              <div className="flex justify-end">
                <FormSubmitButton variant="primary" idleLabel="Set roles" pendingLabel="Saving..." />
              </div>
            </form>
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}
