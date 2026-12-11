# المهمة 12 — FHIR (3 موارد، قراءة فقط)

## الهدف
عرض بيانات المريض بمعيار FHIR: Patient وObservation وMedicationRequest، بنفس قواعد الصلاحيات.

## المتطلبات
المهمتان 06 و07 خلصتا.

## القرارات
- النجاح: المورد **خام**، مع `Content-Type: application/fhir+json`.
- القوائم: `Bundle` من نوع `searchset` من غير pagination.
- الأخطاء: jSend عادي (الـ error handler الموحد).
- المسموح: مريض (لبياناته) ودكتور (لمرضاه). الأدمن → 403.

## التفاصيل وطريقة التنفيذ

### 1) الـ mappers
```js
// services/fhirService.js
const INTERPRETATION = { low: 'L', high: 'H', normal: 'N' };
const ref = (type, id) => ({ reference: `${type}/${id}` });

exports.toFhirPatient = (patient) => ({
  resourceType: 'Patient',
  id: patient.id,
  name: [{ text: patient.user.name }],
  gender: patient.gender,                                   // male | female | other | unknown
  birthDate: patient.dateOfBirth && patient.dateOfBirth.toISOString().slice(0, 10),
});

exports.toFhirObservation = (lab) => ({
  resourceType: 'Observation',
  id: lab.id,
  status: 'final',
  code: { text: lab.testName },
  subject: ref('Patient', lab.patient),
  effectiveDateTime: lab.date.toISOString(),
  valueQuantity: { value: lab.value, unit: lab.unit },
  referenceRange: [{ low: { value: lab.referenceMin }, high: { value: lab.referenceMax } }],
  interpretation: [{ coding: [{
    system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
    code: INTERPRETATION[lab.status],
  }] }],
});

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
```
حقول `gender` لازم تبقى من قيم FHIR (male/female/other/unknown)، فخلّي الـ seed والـ register يستخدموها (أو حوّلها في الـ mapper).

### 2) الـ controller والـ routes
```js
const send = (res, body) => res.status(200).type('application/fhir+json').json(body);

exports.patient = catchAsync(async (req, res) => {
  const patient = await Patient.findById(req.patient.id).populate('user', 'name');
  send(res, fhir.toFhirPatient(patient));
});
exports.observations = catchAsync(async (req, res) => {
  const labs = await LabResult.find({ patient: req.patient.id }).sort('-date');
  send(res, fhir.bundle(labs.map(fhir.toFhirObservation)));
});
exports.medicationRequests = catchAsync(async (req, res) => {
  const meds = await Medication.find({ patient: req.patient.id }).sort('-startDate');
  send(res, fhir.bundle(meds.map(fhir.toFhirMedicationRequest)));
});

// routes/fhirRoutes.js
router.use(protect, restrictTo('patient', 'doctor'));
router.get('/fhir/Patient/:id', checkPatientAccess(fromParams), audit('FHIR Patient'), c.patient);
router.get('/fhir/Observation', checkPatientAccess(fromQuery), audit('FHIR Observation'), c.observations);
router.get('/fhir/MedicationRequest', checkPatientAccess(fromQuery), audit('FHIR MedicationRequest'), c.medicationRequests);
```
- لو `?patient=` ناقصة → `checkPatientAccess` بيرجّع 404؛ لو عايزه 400 ضيف فحص صغير قبله.
- المريض بيبعت Patient id بتاعه (بيجيبه من `/me/profile`)، والفحص بيمنعه من غيره.

### 3) صفحة العرض المقروء (في الفرونت)
بتاخد الـ JSON وتعرضه: اسم المريض وتاريخ ميلاده، وجدول تحاليل (الاسم والقيمة والمدى مع التلوين من `interpretation`)، وقائمة أدوية. شوف `15_frontend.md`.

### 4) اشرح "ليه FHIR؟" في المناقشة
معيار عالمي بيخلي أنظمة طبية مختلفة تتبادل البيانات بنفس الشكل، بدل ما كل نظام يخترع شكله. إحنا غطينا 3 موارد بس ومفهومين كويس.

## شرط الانتهاء (Done)
- الـ 3 endpoints بترجّع JSON بـ `resourceType` صح.
- مريض على Patient id مريض تاني → 403، ودكتور مش مربوط → 403، وأدمن → 403.
- قراءة الـ FHIR بتتسجل في الـ Audit.
