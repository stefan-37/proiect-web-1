import { z } from "zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import CitySelect from "../../../components/CitySelect";
import MeanInput from "../../../components/MeanInput";
import SpecializationChips from "../../../components/SpecializationChips";
import { parseMean } from "../../../utils/mean";
import styles from "./Form.module.css";
import { zodResolver } from "@hookform/resolvers/zod";

const formSchema = z
  .object({
    grade: z.string(),
    unknownGrade: z.boolean(),
    city: z.string(),
    specializationId: z.number().nullable(),
  })
  .transform((v, ctx) => {
    if (v.unknownGrade || v.grade.trim() === "") return { ...v, grade: null };

    const grade = parseMean(v.grade);
    if (grade === null) {
      ctx.addIssue({
        code: "custom",
        path: ["grade"],
        message: "Scrie o medie între 1 și 10.",
      });
      return z.NEVER;
    }
    return { ...v, grade };
  });

type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

export default function Form() {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, unknown, FormOutput>({
    defaultValues: {
      grade: "",
      unknownGrade: false,
      city: "",
      specializationId: null,
    },
    resolver: zodResolver(formSchema),
  });

  const unknownGrade = useWatch({ control, name: "unknownGrade" });
  const navigate = useNavigate();
  function onSubmit(values: FormOutput) {
    navigate({
      to: "/schools",
      search: {
        city: values.city || undefined,
        specialization_id: values.specializationId ?? undefined,
        mean: values.grade ?? undefined,
      },
    });
  }

  return (
    <form
      aria-label="Caută licee"
      className={`card ${styles.form}`}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className={styles.row}>
        <div className={styles.field}>
          <Controller
            name="grade"
            control={control}
            render={({ field }) => (
              <MeanInput
                id="media"
                value={field.value}
                invalid={!!errors.grade}
                onChange={field.onChange}
                disabled={unknownGrade}
              />
            )}
          />
        </div>

        <div className={styles.field}>
          <Controller
            name="city"
            control={control}
            render={({ field }) => (
              <CitySelect
                id="oras"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            {...register("unknownGrade", { deps: ["grade"] })}
          />
          Încă nu știu media
        </label>

        {unknownGrade && (
          <p className={styles.notice}>
            Poți vedea toate liceele acum. După simulare, scrie nota de acolo.
          </p>
        )}
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Ce îți place?</legend>
        <div className={styles.chips}>
          <Controller
            name="specializationId"
            control={control}
            render={({ field }) => (
              <SpecializationChips
                value={field.value}
                onChange={field.onChange}
                showDescription
              />
            )}
          />
        </div>
      </fieldset>

      <button type="submit" className={`btn btn--primary ${styles.submit}`}>
        Vezi liceele
        <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
      </button>
    </form>
  );
}
