"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { toast } from "@/components/ui/toast";

export function StyleGuideDemos() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <section>
        <h2 className="text-headline">Buttons</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>
      <section>
        <h2 className="text-headline">Form fields</h2>
        <div className="mt-5 grid max-w-3xl gap-6 sm:grid-cols-2">
          <TextField label="Name" name="name" required />
          <TextField
            label="Phone"
            name="phone"
            type="tel"
            hint="Include the country code"
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            required
            defaultValue="name@"
            error="Enter an email address, like name@example.com"
          />
          <SelectField label="Topic" name="topic" required>
            <option>Orders</option>
            <option>Something else</option>
          </SelectField>
          <TextAreaField label="Notes" name="notes" />
        </div>
      </section>
      <section>
        <h2 className="text-headline">Modal and toast</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Open modal
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.success("Changes saved", {
                description: "The new details show on your page now.",
              })
            }
          >
            Show toast
          </Button>
        </div>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Delete this page?"
          closeOnOutsideClick
          footer={
            <>
              <Button
                variant="secondary"
                data-autofocus
                onClick={() => setOpen(false)}
              >
                Keep page
              </Button>
              <Button variant="danger" onClick={() => setOpen(false)}>
                Delete page
              </Button>
            </>
          }
        >
          <p>People with the link will see a “Page not found” message.</p>
        </Modal>
      </section>
    </>
  );
}
