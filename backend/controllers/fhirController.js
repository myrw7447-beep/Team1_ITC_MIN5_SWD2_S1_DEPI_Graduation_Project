const Patient = require('../models/Patient');
const LabResult = require('../models/LabResult');
const Medication = require('../models/Medication');
const catchAsync = require('../utils/catchAsync');
const fhir = require('../services/fhirService');

const sendFhir = (res, body) =>
  res.status(200).type('application/fhir+json').json(body);

exports.patient = catchAsync(async (req, res) => {
  const patient = await Patient.findById(req.patient.id).populate('user', 'name');
  sendFhir(res, fhir.toFhirPatient(patient));
});

exports.observations = catchAsync(async (req, res) => {
  const labs = await LabResult.find({ patient: req.patient.id }).sort('-date');
  sendFhir(res, fhir.bundle(labs.map(fhir.toFhirObservation)));
});

exports.medicationRequests = catchAsync(async (req, res) => {
  const meds = await Medication.find({ patient: req.patient.id }).sort('-startDate');
  sendFhir(res, fhir.bundle(meds.map(fhir.toFhirMedicationRequest)));
});
