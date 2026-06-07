import { GuardarNotasInput } from './notas.schemas';
import { NotasRepository } from './notas.repository';

export class NotasService {
  private notasRepo: NotasRepository;

  constructor() {
    this.notasRepo = new NotasRepository();
  }

  /**
   * Cálculo centralizado de la nota final. Se mudó del Fat Client al Backend.
   */
  calculateFinalGrade(evaluations: any[], isWeighted: boolean): number {
    let finalGrade = 0;
    
    if (isWeighted) {
      let totalWeight = 0;
      let weightedSum = 0;
      
      evaluations.forEach(ev => {
        const peso = Number(ev.peso) || 0;
        const nota = Number(ev.nota) || 0;
        totalWeight += peso;
        weightedSum += nota * (peso / 100);
      });

      if (totalWeight === 0) return 0;
      
      // Normalizar a escala de 20 si los pesos no suman 100
      finalGrade = totalWeight === 100 ? weightedSum : (weightedSum / totalWeight) * 100;
    } else {
      // Promedio simple
      if (evaluations.length === 0) return 0;
      const sum = evaluations.reduce((acc, curr) => acc + (Number(curr.nota) || 0), 0);
      finalGrade = sum / evaluations.length;
    }

    // Redondear a 1 decimal y aplicar clamp [0, 20]
    return Math.min(Math.max(Math.round(finalGrade * 10) / 10, 0), 20);
  }

  /**
   * Regla de negocio crítica mudada al Backend.
   */
  determineCondition(notaFinal: number, attendancePercentage: number): string {
    if (attendancePercentage === 0) return 'desaprobado'; // Regla estricta
    if (notaFinal >= 16) return 'sobresaliente';
    if (notaFinal >= 14) return 'aprobado';
    if (notaFinal >= 11) return 'en proceso';
    return 'desaprobado';
  }

  /**
   * Orquestador que calcula y guarda transaccionalmente.
   */
  async guardarNotas(input: GuardarNotasInput, profesorId: string) {
    // 1. Cálculos de negocio (Backend Side)
    const notaFinal = this.calculateFinalGrade(input.evaluaciones, input.esPonderado);
    const condicion = this.determineCondition(notaFinal, input.asistenciaPorcentaje);

    // 2. Persistencia atómica
    const historialId = await this.notasRepo.guardarNotasConDetalle(
      profesorId,
      input.estudianteId,
      input.cursoId,
      notaFinal,
      condicion,
      input.año,
      input.ciclo,
      input.evaluaciones
    );

    return {
      success: true,
      data: {
        historialId,
        notaFinalGenerada: notaFinal,
        condicionGenerada: condicion
      },
      message: "Notas calculadas y guardadas exitosamente"
    };
  }
}
