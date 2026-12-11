const INTERPRETATION = {
  low: 'L',
  high: 'H',
  normal: 'N',
};

const ref = (type, id) => ({ reference: `${type}/${id}` });

exports.toFhirPatient = (patient) => {
  const resource = {
    resourceType: 'Patient',
    id: patient.id,
    name: [{ text: patient.user && patient.user.name ? patient.user.name : 'Unknown' }],
  };
  if (patient.gender) {
    resource.gender = patient.gender;
  }
  if (patient.dateOfBirth) {
    resource.birthDate = patient.dateOfBirth.toISOString().slice(0, 10);
  }
  return resource;
};

exports.toFhirObservation = (lab) => {
  const observation = {
    resourceType: 'Observation',
    id: lab.id,
    status: lab.status === 'pending' ? 'registered' : 'final',
    code: { text: lab.testName },
    subject: ref('Patient', lab.patient),
    effectiveDateTime: lab.date.toISOString(),
  };

  if (typeof lab.value === 'number') {
    observation.valueQuantity = { value: lab.value, unit: lab.unit };
  } else if (lab.valueText) {
    observation.valueString = lab.valueText;
  }

  if (typeof lab.referenceMin === 'number' && typeof lab.referenceMax === 'number') {
    observation.referenceRange = [
      {
        low: { value: lab.referenceMin },
        high: { value: lab.referenceMax },
      },
    ];
  }

  if (INTERPRETATION[lab.status]) {
    observation.interpretation = [
      {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
            code: INTERPRETATION[lab.status],
          },
        ],
      },
    ];
  }

  return observation;
};

exports.toFhirMedicationRequest = (med) => ({
  resourceType: 'MedicationRequest',
  id: med.id,
  status: med.isActive ? 'active' : 'stopped',
  intent: 'order',
  medicationCodeableConcept: { text: med.name },
  subject: ref('Patient', med.patient),
  authoredOn: med.startDate.toISOString(),
  requester: ref('Practitioner', med.doctor),
  dosageInstruction: [{ text: `${med.dose} - ${med.frequency}` }],
});

exports.bundle = (resources) => ({
  resourceType: 'Bundle',
  type: 'searchset',
  total: resources.length,
  entry: resources.map((resource) => ({ resource })),
});
