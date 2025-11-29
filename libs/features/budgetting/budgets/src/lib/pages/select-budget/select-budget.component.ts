import {Component, OnInit, Inject, signal, computed, effect} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {toSignal} from '@angular/core/rxjs-interop';

import {cloneDeep as __cloneDeep, flatMap as __flatMap} from 'lodash';
import { Logger } from '@iote/bricks-angular';

import {Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview} from '@app/model/finance/planning/budgets';
import {BudgetsStore, OrgBudgetsStore} from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss',
    '../../components/budget-view-styles.scss'
    ],
})

/** List of all active budgets on the system */ 
export class SelectBudgetPageComponent implements OnInit {

  // inject dependencies using inject() 
  private _orgBudgets$$ = Inject(OrgBudgetsStore);
  private _budgets$$ = Inject(BudgetsStore);
  private _dialog = Inject(MatDialog);
  private _logger = Inject(Logger)

  // convert observables to signals
  private overview = toSignal(this._orgBudgets$$.get(), {initiateValue: {} as OrgBudgetsOverview});
  private sharedBudgets = toSignal(this._budgets$$.get(), {initiateValue: []});

  // Computed signal that combines overview and budgets
  allBudgets = computed(() => {
    const overViewData = __flatMap(this.overview());
    const budgetsData = __flatMap(this.sharedBudgets());

    const transformedBudget = budgetsData.map((budget:any) => {
      budget['endYear'] = budget.startYear + budget.duration - 1;
      return budget;
    });

    return {
      overview: overViewData,
      budgets: transformedBudget
    };
  });

  showFilter = signal(false);

  contructor() {
    // use Effect for side effects (replaces subscribe)
    effect(() => {
      const budgets = this.allBudgets();
      this._logger.log(() => `Loaded ${budgets.budgets.length} budgets`);
    });
  }

  ngOnInit(){
    // Data loading happpens automatically through signals
  }

  applyFilter (event: Event) {
    const filterView = (event.target as HTMLInputElement).value;
    // filter logic here
  }

  fieldsFilter(value:any) {
    // filter Logic
  }
  toogleFilter (value:boolean) {
    this.showFilter.set(value)
  }

  openDialog(parent: Budget | false): void {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-container',
      width: '600px',
      data: parent !=null ? parent :  false
    });
    dialog.afterClosed().subscribe(() => {
      // Dialog after action
    });
  }

  // Returns true if the budget can be activated
  canPromote(record: BudgetRecord){
    return (record.budget as any).canBeActivated;
  }

  // Activate Budget -> Promote to be used in
  setActive(record: BudgetRecord){
    const toSave = __cloneDeep(record.budget);

    // clean up budget record values
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    // set Active
    toSave.status = BudgetStatus.InUse;
    (record as any).updating = true;

    // fire update
    this._budgets$$.update(toSave)
    .subscribe(() => {
      (record as any).updating =  false;
      this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`)
    });
  }

}