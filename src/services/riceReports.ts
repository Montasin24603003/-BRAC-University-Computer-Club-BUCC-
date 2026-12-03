export interface RicePhoto {
  name: string;
  type: string;
  blob: Blob;
}

export interface RiceReport {
  id: string;
  createdAt: string;
  division: string;
  district: string;
  cropStage: string;
  symptoms: string;
  weather: { temperature: number; humidity: number; rainMm: number; soilMoisture: number; evapotranspiration: number } | null;
  photos: RicePhoto[];
  status: 'waiting-for-diagnosis' | 'diagnosed';
  diagnosis?: { issue: string; confidence: number; actions: string[] };
}

const DB_NAME = 'krishokbondhu-field-reports';
const STORE_NAME = 'rice-reports';
let database: Promise<IDBDatabase> | undefined;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('This browser does not support offline report storage.'));
  if (!database) {
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Could not open local report storage.'));
      request.onblocked = () => reject(new Error('Local report storage is busy in another tab.'));
    });
  }
  return database;
}

export async function saveRiceReport(report: RiceReport): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(report);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not save the report.'));
    tx.onabort = () => reject(tx.error ?? new Error('Report saving was cancelled.'));
  });
}

export async function listRiceReports(): Promise<RiceReport[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve((request.result as RiceReport[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    request.onerror = () => reject(request.error ?? new Error('Could not read saved reports.'));
  });
}

export async function deleteRiceReport(id: string): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not remove the report.'));
  });
}

export async function requestRiceDiagnosis(report: RiceReport): Promise<NonNullable<RiceReport['diagnosis']>> {
  const endpoint = import.meta.env.VITE_RICE_DIAGNOSIS_API_URL;
  if (!endpoint) throw new Error('AI diagnosis is not connected in this build. Your report is saved on this device.');
  const target = new URL(endpoint, window.location.origin);
  if (target.origin !== window.location.origin && target.protocol !== 'https:') {
    throw new Error('The diagnosis endpoint must use HTTPS. Your report is saved on this device.');
  }

  const body = new FormData();
  body.append('division', report.division);
  body.append('district', report.district);
  body.append('cropStage', report.cropStage);
  body.append('symptoms', report.symptoms);
  if (report.weather) body.append('weather', JSON.stringify(report.weather));
  report.photos.forEach((photo, index) => body.append('photos', photo.blob, photo.name || `rice-${index + 1}.jpg`));

  const response = await fetch(target.href, { method: 'POST', body });
  if (!response.ok) throw new Error(`Diagnosis service returned ${response.status}. Your report is saved on this device.`);
  const result = await response.json();
  if (typeof result?.issue !== 'string' || typeof result?.confidence !== 'number' || !Array.isArray(result?.actions)) {
    throw new Error('Diagnosis service returned an unexpected response. Your report is saved on this device.');
  }
  return {
    issue: result.issue.slice(0, 120),
    confidence: Math.max(0, Math.min(1, result.confidence)),
    actions: result.actions.filter((item: unknown): item is string => typeof item === 'string').slice(0, 5).map((item: string) => item.slice(0, 240)),
  };
}
