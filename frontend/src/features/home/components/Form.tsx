import React, { useState } from "react";
import { useCities } from "../../../services/schools/hooks";
import { useSpecializations } from "../../../services/specializations/hooks";
import type { Specialization } from "../../../services/specializations/types";
import { useNavigate } from "@tanstack/react-router";

export default function Form() {
  const {
    data: specializations = [],
    isLoading: isLoadingSpecialization,
    error: errorSpecializations,
  } = useSpecializations();
  const {
    data: cities = [],
    isLoading: isLoadingCities,
    error: errorCities,
  } = useCities();

  const [specializationName, setSpecializationName] = useState("");
  const [city, setCity] = useState("");

  const selectedSpecialization =
    specializations.find((s) => s.name === specializationName) ??
    specializations[0];

  const navigate = useNavigate();
  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    navigate({
      to: "/schools",
      search: {
        city: city || undefined,
        specialization_id:
          selectedSpecialization?.specialization_id || undefined,
      },
    });
  }

  return (
    <>
      {(isLoadingSpecialization || isLoadingCities) && <p>Loading...</p>}
      {(errorSpecializations || errorCities) && (
        <p>
          Error: {errorSpecializations?.message} - {errorCities?.message}
        </p>
      )}
      <form onSubmit={(e) => handleSubmit(e)}>
        <select
          value={selectedSpecialization?.name ?? ""}
          onChange={(e) => setSpecializationName(e.target.value)}
          required
        >
          {specializations.map((s: Specialization) => (
            <option key={s.specialization_id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">Toate orașele</option>
          {cities.map((c: string) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button type="submit">Search</button>
        {selectedSpecialization?.description && (
          <p>{selectedSpecialization.description}</p>
        )}
      </form>
    </>
  );
}
