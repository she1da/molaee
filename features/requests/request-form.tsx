"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  HardHat,
  PackageX,
  Send,
  Truck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ChoiceCards } from "@/components/ui/choice-cards";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/states";
import { useCreateOrder } from "@/lib/api/hooks";
import { deliveryOptions, getLine, LINES } from "@/lib/catalog/data";
import { DELIVERY_ETA, DELIVERY_LABEL, DELIVERY_OPTION, URGENCY_LABEL } from "@/lib/domain/labels";
import {
  MAX_NOTE_LENGTH,
  MAX_QUANTITY,
  newOrderSchema,
  type NewOrder,
  type Part,
} from "@/lib/domain/schemas";
import { cn, formatEuro } from "@/lib/utils";

const STEPS = [
  { title: "Where is it needed?", fields: ["lineId", "station", "quantity"] },
  { title: "How urgent is it?", fields: ["urgency", "note"] },
  { title: "How should it arrive?", fields: ["delivery"] },
  { title: "Check and send", fields: [] },
] as const satisfies readonly { title: string; fields: readonly FieldPath<NewOrder>[] }[];

/** The shared request schema, plus this part's stock limit and who may bring it. */
function schemaFor(part: Part) {
  return newOrderSchema.extend({
    quantity: newOrderSchema.shape.quantity.refine((q) => q <= part.stock, {
      message: `Only ${part.stock} in stock`,
    }),
    delivery: newOrderSchema.shape.delivery.refine((d) => deliveryOptions(part).includes(d), {
      message: "This part must be brought and installed by a field expert",
    }),
  });
}

export function RequestForm({ part }: { part: Part }) {
  const router = useRouter();
  const createOrder = useCreateOrder();
  const [step, setStep] = useState(0);
  // Set once the request is saved; the skeleton stays up until the request page replaces it.
  const [sent, setSent] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const movedRef = useRef(false);
  const ids = { urgency: useId(), delivery: useId() };

  const defaultValues: NewOrder = {
    partId: part.id,
    quantity: 1,
    lineId: "",
    station: "",
    urgency: "machine_down",
    delivery: part.requiresExpert ? "expert" : "runner",
    note: "",
  };
  const form = useForm<NewOrder>({ resolver: zodResolver(schemaFor(part)), defaultValues });
  const { register, control, handleSubmit, trigger, setValue, formState } = form;
  const errors = formState.errors;
  const values: NewOrder = { ...defaultValues, ...useWatch({ control }) };
  const line = getLine(values.lineId);
  const current = STEPS[step] ?? STEPS[0];
  const isReview = step === STEPS.length - 1;

  // Hidden routes stay mounted (Activity) and run effect cleanups when hidden, so start
  // fresh for the next request only once this page is out of sight. Resetting on success
  // instead would flash an empty form while the request page loads.
  useEffect(
    () => () => {
      form.reset();
      setStep(0);
      setSent(false);
      movedRef.current = false;
    },
    [form],
  );

  // Move focus to the new step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (movedRef.current) headingRef.current?.focus();
  }, [step]);

  async function next() {
    const valid = await trigger([...current.fields]);
    if (!valid) return;
    movedRef.current = true;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    movedRef.current = true;
    setStep((s) => Math.max(s - 1, 0));
  }

  function onValid(data: NewOrder) {
    createOrder.mutate(data, {
      onSuccess: (order) => {
        setSent(true);
        router.push(`/requests/${order.id}?sent=1`);
      },
    });
  }

  if (part.stock === 0) {
    return (
      <div className="flex flex-col items-start gap-2">
        <PackageX aria-hidden className="size-7 text-danger" />
        <h2 className="text-lg font-semibold">Out of stock at the parts desk</h2>
        <p className="text-sm text-muted">
          This part can&apos;t be requested right now. Call the parts desk on extension 2210 to
          check for a replacement or a supplier order.
        </p>
      </div>
    );
  }

  if (createOrder.isPending || sent) return <SendingSkeleton />;

  return (
    <form
      onSubmit={(event) => {
        // Enter in a field on an earlier step means "continue", never "send".
        if (!isReview) {
          event.preventDefault();
          void next();
          return;
        }
        void handleSubmit(onValid)(event);
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <StepIndicator step={step} />

      <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
        {current.title}
      </h2>

      {step === 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Line" error={errors.lineId?.message}>
            {(a11y) => (
              <Select
                {...a11y}
                {...register("lineId", { onChange: () => setValue("station", "") })}
              >
                <option value="">Choose a line…</option>
                {LINES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field
            label="Station"
            error={errors.station?.message}
            hint={line ? undefined : "Choose a line first"}
          >
            {(a11y) => (
              <Select {...a11y} {...register("station")} disabled={!line}>
                <option value="">Choose a station…</option>
                {line?.stations.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field
            label="Quantity"
            error={errors.quantity?.message}
            hint={`${part.stock} in stock, up to ${Math.min(part.stock, MAX_QUANTITY)} per request`}
          >
            {(a11y) => (
              <Input
                {...a11y}
                type="number"
                inputMode="numeric"
                min={1}
                max={Math.min(part.stock, MAX_QUANTITY)}
                {...register("quantity", { valueAsNumber: true })}
              />
            )}
          </Field>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-4">
          <span id={ids.urgency} className="sr-only">
            Urgency
          </span>
          <Controller
            control={control}
            name="urgency"
            render={({ field }) => (
              <ChoiceCards
                aria-labelledby={ids.urgency}
                value={field.value}
                onValueChange={field.onChange}
                className="sm:grid-cols-2"
                choices={[
                  {
                    value: "machine_down",
                    title: (
                      <span className="flex items-center gap-2">
                        <AlertTriangle aria-hidden className="size-4 text-danger" />
                        {URGENCY_LABEL.machine_down}
                      </span>
                    ),
                    description:
                      "Production has stopped. Goes to the top of the parts desk's board.",
                  },
                  {
                    value: "planned",
                    title: (
                      <span className="flex items-center gap-2">
                        <CalendarClock aria-hidden className="size-4" />
                        {URGENCY_LABEL.planned}
                      </span>
                    ),
                    description: "For scheduled maintenance or a part that's wearing out.",
                  },
                ]}
              />
            )}
          />
          <Field
            label="Note for the parts desk (optional)"
            error={errors.note?.message}
            hint={`What failed, or anything the runner should know. Up to ${MAX_NOTE_LENGTH} characters.`}
          >
            {(a11y) => <Textarea {...a11y} {...register("note")} maxLength={MAX_NOTE_LENGTH} />}
          </Field>
        </div>
      )}

      {step === 2 && part.requiresExpert && (
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3 rounded-xl border border-primary p-4 ring-2 ring-primary/25">
            <HardHat aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <p className="font-medium">{DELIVERY_OPTION.expert}</p>
              <p className="text-sm text-muted">
                This part needs a specialist to install, so a field expert brings it and installs it
                with you, {DELIVERY_ETA.expert}.
              </p>
            </div>
          </div>
        </div>
      )}

      {step === 2 && !part.requiresExpert && (
        <div className="flex flex-col gap-3">
          <span id={ids.delivery} className="sr-only">
            Delivery method
          </span>
          <Controller
            control={control}
            name="delivery"
            render={({ field }) => (
              <ChoiceCards
                aria-labelledby={ids.delivery}
                value={field.value}
                onValueChange={field.onChange}
                choices={(["runner", "expert"] as const).map((method) => ({
                  value: method,
                  title: (
                    <span className="flex items-center gap-2">
                      {method === "runner" ? (
                        <Truck aria-hidden className="size-4" />
                      ) : (
                        <HardHat aria-hidden className="size-4" />
                      )}
                      {DELIVERY_OPTION[method]}
                    </span>
                  ),
                  description:
                    method === "runner"
                      ? `To your station, ${DELIVERY_ETA.runner}. You install it.`
                      : `They install it with you, ${DELIVERY_ETA.expert}.`,
                }))}
              />
            )}
          />
        </div>
      )}

      {isReview && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-lg bg-surface-2 p-4 text-sm">
          <dt className="text-muted">Part</dt>
          <dd className="font-medium">
            {part.name} × {values.quantity}
          </dd>
          <dt className="text-muted">Where</dt>
          <dd>
            {line?.name}, {values.station}
          </dd>
          <dt className="text-muted">Urgency</dt>
          <dd className={cn(values.urgency === "machine_down" && "font-medium text-danger")}>
            {URGENCY_LABEL[values.urgency]}
          </dd>
          <dt className="text-muted">Brought by</dt>
          <dd>
            {DELIVERY_LABEL[values.delivery]}, {DELIVERY_ETA[values.delivery]}
          </dd>
          {values.note && (
            <>
              <dt className="text-muted">Note</dt>
              <dd className="break-words">{values.note}</dd>
            </>
          )}
          <dt className="text-muted">Parts cost</dt>
          <dd>{formatEuro(part.unitCost * (values.quantity || 0))}</dd>
        </dl>
      )}

      {createOrder.isError && (
        <p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-danger">
          {createOrder.error.message} Your answers are kept, so you can send it again.
        </p>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        {step > 0 ? (
          <Button variant="ghost" onClick={back}>
            <ArrowLeft aria-hidden />
            Back
          </Button>
        ) : (
          <span />
        )}
        {isReview ? (
          // Distinct keys stop React reusing the Continue button as the submit button
          // mid-click, which would send the form from the last step.
          <Button
            key="send"
            type="submit"
            variant="accent"
            size="lg"
            disabled={createOrder.isPending}
          >
            <Send aria-hidden />
            {createOrder.isPending ? "Sending…" : "Send request"}
          </Button>
        ) : (
          <Button key="continue" size="lg" onClick={() => void next()}>
            Continue
            <ArrowRight aria-hidden />
          </Button>
        )}
      </div>
    </form>
  );
}

/** Stands in for the form from "Send" until the new request's page takes over. */
function SendingSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Sending your request</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-1.5 w-full" />
      </div>
      <Skeleton className="h-7 w-48" />
      <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-lg bg-surface-2 p-4">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="contents">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-full max-w-56" />
          </div>
        ))}
      </div>
      <div className="flex justify-end border-t border-line pt-4">
        <Skeleton className="h-12 w-40 rounded-lg" />
      </div>
    </div>
  );
}

function StepIndicator({ step }: { step: number }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-muted">
        Step {step + 1} of {STEPS.length}
      </p>
      <ol className="flex gap-1.5" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s.title} aria-current={i === step ? "step" : undefined} className="flex-1">
            <span
              className={cn(
                "block h-1.5 rounded-full bg-line",
                i < step && "bg-primary",
                i === step && "bg-accent",
              )}
            />
            <span className="sr-only">
              {s.title}
              {i < step ? " (done)" : ""}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
