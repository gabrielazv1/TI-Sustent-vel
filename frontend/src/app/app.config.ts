import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

import { NgChartsModule as ChartsModule, NgChartsModule } from 'ng2-charts'; 

import * as ChartDataLabels from 'chartjs-plugin-datalabels';

import { 
  Layout,
  FileText,
  Target,
  Award,
  Settings,
  FolderPlus,
  MoreVertical,
  User,
  Mail,
  Phone,
  Lock,
  Feather,
  CreditCard,
  LogOut,
  Activity,
  CheckCircle,
  Gift,
  Package,
  BarChart2,
  Users,
  RefreshCw,
  TrendingUp,
  Calendar,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  ArrowUpCircle,
  ArrowDownCircle,
  XCircle,
  Clock,
  Plus,
  DollarSign,
  X,
  Edit,
  Trash2,
  AlertCircle,
  Loader
} from 'angular-feather/icons';

import { FeatherModule } from 'angular-feather';

const allIcons = {
  Layout,
  FileText,
  Target,
  Award,
  Settings,
  FolderPlus,
  MoreVertical,
  User,
  Mail,
  Phone,
  Lock,
  Feather,
  CreditCard,
  LogOut,
  Activity,
  CheckCircle,
  Gift,
  Package,
  BarChart2,
  Users,
  RefreshCw,
  TrendingUp,
  Calendar,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  ArrowUpCircle,
  ArrowDownCircle,
  XCircle,
  Clock,
  Plus,
  DollarSign,
  X,
  Edit,
  Trash2,
  AlertCircle,
  Loader,
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    importProvidersFrom(NgChartsModule), 
    importProvidersFrom(FeatherModule.pick(allIcons))
  ]
};