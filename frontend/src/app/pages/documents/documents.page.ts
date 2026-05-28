import { Component, OnInit } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent, IonSpinner, ToastController } from '@ionic/angular/standalone';

import { DocumentService } from '../../services/document.service';
import { BackendDocumentType, VehicleDocument } from '../../models/document';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, FormsModule, RouterLink, IonContent, IonSpinner],
  templateUrl: './documents.page.html'
})
export class DocumentsPage implements OnInit {
  motorcycleId = '';

  loading = true;
  saving = false;

  documents: VehicleDocument[] = [];

  selectedType: BackendDocumentType = 'SOAT';
  issueDate = '';
  expiryDate = '';

  editingId: string | null = null;
  editType: BackendDocumentType = 'SOAT';
  editIssueDate = '';
  editExpiryDate = '';
  returnTo = '/tabs/moto';

  readonly documentTypes: BackendDocumentType[] = [
    'SOAT',
    'TECHNOMECHANICAL',
    'LICENSE',
    'TAX'
  ];

  constructor(
    private route: ActivatedRoute,
    private documentService: DocumentService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async ngOnInit() {
    this.motorcycleId = this.route.snapshot.paramMap.get('id') ?? '';
    this.returnTo = this.route.snapshot.queryParamMap.get('returnTo') ?? '/tabs/moto';
    await this.loadDocuments();
  }

  async loadDocuments() {
    this.loading = true;

    try {
      this.documents = await this.documentService.listByMotorcycle(this.motorcycleId);
    } catch {
      await this.showToast('No se pudieron cargar los documentos');
    } finally {
      this.loading = false;
    }
  }

  async saveDocument() {
    if (!this.issueDate || !this.expiryDate) {
      await this.showToast('Completa las fechas');
      return;
    }

    this.saving = true;

    try {
      await this.documentService.saveDocument(
        this.motorcycleId,
        this.selectedType,
        {
          issueDate: this.issueDate,
          expiryDate: this.expiryDate,
          status: 'ACTIVE'
        }
      );

      this.issueDate = '';
      this.expiryDate = '';

      await this.loadDocuments();
      await this.showToast('Documento guardado');
    } catch {
      await this.showToast('No se pudo guardar');
    } finally {
      this.saving = false;
    }
  }

  startEdit(doc: VehicleDocument) {
    this.editingId = doc.id ?? null;
    this.editType = doc.type;
    this.editIssueDate = doc.issueDate?.substring(0, 10);
    this.editExpiryDate = doc.expiryDate?.substring(0, 10);
  }

  cancelEdit() {
    this.editingId = null;
  }

  async saveEdit(doc: VehicleDocument) {
    if (!doc.id) return;

    if (!this.editIssueDate || !this.editExpiryDate) {
      await this.showToast('Completa las fechas');
      return;
    }

    try {
      await this.documentService.saveDocument(
        this.motorcycleId,
        this.editType,
        {
          issueDate: this.editIssueDate,
          expiryDate: this.editExpiryDate,
          status: 'ACTIVE'
        }
      );

      this.editingId = null;
      await this.loadDocuments();
      await this.showToast('Documento actualizado');
    } catch {
      await this.showToast('No se pudo actualizar');
    }
  }

  async deleteDocument(doc: VehicleDocument) {
    if (!doc.id) return;

    const ok = confirm(`¿Eliminar ${this.documentLabel(doc.type)}?`);
    if (!ok) return;

    try {
      await this.documentService.deleteDocument(doc.id);
      await this.loadDocuments();
      await this.showToast('Documento eliminado');
    } catch {
      await this.showToast('No se pudo eliminar');
    }
  }

  documentLabel(type: BackendDocumentType): string {
    switch (type) {
      case 'SOAT':
        return 'SOAT';
      case 'TECHNOMECHANICAL':
        return 'Tecnomecánica';
      case 'LICENSE':
        return 'Licencia';
      case 'TAX':
        return 'Impuesto';
      default:
        return type;
    }
  }

  documentStatus(doc: VehicleDocument): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(doc.expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil(
      (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays < 0) return 'Vencido';
    if (diffDays <= 30) return `Próximo a vencer (${diffDays} días)`;
    return 'Vigente';
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position: 'top'
    });

    await toast.present();
  }
  goBack() {
    void this.router.navigateByUrl(this.returnTo);
  }
}