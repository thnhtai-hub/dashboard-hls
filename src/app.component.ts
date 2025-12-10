import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

// --- TYPE DEFINITIONS ---
type MainView = 'home' | 'dashboard' | 'duyet_hoc_lieu' | 'teachers_detail' | 'units_detail';

interface StatCard {
  title: string;
  value: string;
  icon: string; // SVG path
  color: string;
  change?: string;
  changeType?: 'increase' | 'decrease';
  action?: MainView;
}

interface ApprovalStatus {
  status: 'Approved' | 'Pending' | 'Rejected';
  count: number;
}

interface DataPoint {
  label: string;
  value: number;
}

interface UnitLeaderboardItem {
  id: string;
  name: string;
  value: number;
}

// Updated interface
interface FullTeacherInfo {
  name: string;
  schoolId: string;
  schoolName: string;
  value: number;
}


interface TeacherContribution {
  name: string;
  count: number;
}

interface SchoolContribution {
  name: string;
  total: number;
  teachers: TeacherContribution[];
}

interface MonthlyContributionDetail {
  label: string;
  total: number;
  schools: SchoolContribution[];
}

// --- MOCK DATA ---
// Helper to generate random school IDs starting with '7'
const generateRandomSchoolId = (): string => {
  const randomPart = Math.floor(1000000 + Math.random() * 9000000).toString();
  return `7${randomPart.substring(0, 7)}`;
};

const STAT_CARDS_DATA: StatCard[] = [
  { title: 'Tổng số học liệu', value: '15,729', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10', color: 'blue', change: '+12.5%', changeType: 'increase' },
  { title: 'Học liệu đã duyệt', value: '12,652', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', color: 'green', change: '+8.2%', changeType: 'increase' },
  { title: 'Giáo viên tham gia', value: '3,480', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z', color: 'purple', change: '+210 new', changeType: 'increase', action: 'teachers_detail' },
  { title: 'Đơn vị tham gia', value: '215', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4', color: 'yellow', change: '+5 new', changeType: 'increase', action: 'units_detail' }
];

const APPROVAL_STATUS_DATA: ApprovalStatus[] = [
  { status: 'Approved', count: 12652 },
  { status: 'Pending', count: 2811 },
  { status: 'Rejected', count: 266 }
];

const DETAILED_CONTRIBUTIONS_DATA: MonthlyContributionDetail[] = [
    { label: 'Jan', total: 200, schools: [ { name: 'Trường THCS Colette', total: 120, teachers: [{name: 'Lê Minh Cường', count: 75}, {name: 'Phạm Thuỳ Dung', count: 45}] }, { name: 'Trường Tiểu học Nguyễn Bỉnh Khiêm', total: 80, teachers: [{name: 'Hoàng Quốc Việt', count: 68}, {name: 'Trần Thị Bích', count: 12}] } ]},
    { label: 'Feb', total: 300, schools: [ { name: 'Trường THPT Gia Định', total: 300, teachers: [{name: 'Trần Thị Bích', count: 81}, {name: 'Nguyễn Văn An', count: 88}, {name: 'Lê Minh Cường', count: 75}, {name: 'Phạm Thuỳ Dung', count: 56}] } ] },
    { label: 'Mar', total: 500, schools: [ { name: 'Trường THPT Chuyên Trần Đại Nghĩa', total: 500, teachers: [{name: 'Nguyễn Văn An', count: 88}] } ] },
    { label: 'Apr', total: 450, schools: [ { name: 'Trường THCS Colette', total: 450, teachers: [{name: 'Lê Minh Cường', count: 75}] } ] },
    { label: 'May', total: 600, schools: [ { name: 'Trường Tiểu học Nguyễn Bỉnh Khiêm', total: 300, teachers: [{name: 'Hoàng Quốc Việt', count: 68}] }, { name: 'Phòng GD&ĐT Quận 1', total: 300, teachers: [{name: 'Phạm Thuỳ Dung', count: 72}] } ] },
    { label: 'Jun', total: 800, schools: [ { name: 'Trường THPT Gia Định', total: 800, teachers: [{name: 'Trần Thị Bích', count: 81}] } ] },
    { label: 'Jul', total: 750, schools: [ { name: 'Trường THPT Chuyên Trần Đại Nghĩa', total: 750, teachers: [{name: 'Nguyễn Văn An', count: 88}] } ] },
    { label: 'Aug', total: 900, schools: [ { name: 'Trường THCS Colette', total: 900, teachers: [{name: 'Lê Minh Cường', count: 75}] } ] }
];

const MATERIALS_BY_SUBJECT_DATA: DataPoint[] = [
    { label: 'Toán', value: 3200 }, { label: 'Ngữ văn', value: 2800 }, { label: 'Ngoại ngữ', value: 2100 },
    { label: 'Lịch sử & Địa lí', value: 1500 }, { label: 'Khoa học tự nhiên', value: 1800 }, { label: 'Giáo dục công dân', value: 950 },
    { label: 'Công nghệ', value: 800 }, { label: 'Tin học', value: 1100 }, { label: 'Âm nhạc', value: 650 },
    { label: 'Mĩ thuật', value: 600 }, { label: 'Giáo dục thể chất', value: 450 }
];

const MATERIALS_BY_GRADE_DATA: DataPoint[] = [
    { label: 'Khối 1', value: 1500 }, { label: 'Khối 2', value: 1300 }, { label: 'Khối 3', value: 1600 },
    { label: 'Khối 4', value: 1450 }, { label: 'Khối 5', value: 1700 }, { label: 'Khối 6', value: 1200 },
    { label: 'Khối 7', value: 1150 }, { label: 'Khối 8', value: 1100 }, { label: 'Khối 9', value: 1350 },
    { label: 'Khối 10', value: 1050 }, { label: 'Khối 11', value: 980 }, { label: 'Khối 12', value: 1280 }
];

// --- Leaderboard Data Generation ---
const unitData = [
  { id: 'T541', name: 'Trường THPT Chuyên Trần Đại Nghĩa', value: 512 },
  { id: 'T123', name: 'Trường THPT Gia Định', value: 489 },
  { id: 'C331', name: 'Trường THCS Colette', value: 450 },
  { id: 'N621', name: 'Trường Tiểu học Nguyễn Bỉnh Khiêm', value: 412 },
  { id: 'Q1-PGD', name: 'Phòng GD&ĐT Quận 1', value: 380 }
];
const originalUnitMap = new Map<string, string>(unitData.map(u => [u.id, u.name]));

const teacherData = [
  { name: 'Nguyễn Văn An', schoolId: 'T541', value: 88 },
  { name: 'Trần Thị Bích', schoolId: 'T123', value: 81 },
  { name: 'Lê Minh Cường', schoolId: 'C331', value: 75 },
  { name: 'Phạm Thuỳ Dung', schoolId: 'Q1-PGD', value: 72 },
  { name: 'Hoàng Quốc Việt', schoolId: 'N621', value: 68 }
];

const schoolIdMap = new Map<string, string>();
const TOP_CONTRIBUTING_UNITS_DATA: UnitLeaderboardItem[] = unitData.map(unit => {
  const newId = generateRandomSchoolId();
  schoolIdMap.set(unit.id, newId);
  return { ...unit, id: newId };
});

const TOP_CONTRIBUTING_TEACHERS_DATA: FullTeacherInfo[] = teacherData.map(teacher => ({
  name: teacher.name,
  value: teacher.value,
  schoolId: schoolIdMap.get(teacher.schoolId) || generateRandomSchoolId(),
  schoolName: originalUnitMap.get(teacher.schoolId) || 'Không xác định',
}));

// --- Full Lists for Detail Pages ---
const ALL_UNITS_DATA: UnitLeaderboardItem[] = [
    ...TOP_CONTRIBUTING_UNITS_DATA,
    ...Array.from({ length: 210 }, (_, i) => {
        const id = generateRandomSchoolId();
        return { id, name: `Đơn vị Giáo dục #${i + 6}`, value: Math.floor(Math.random() * 350) + 1 };
    })
].sort((a, b) => b.value - a.value);

const ALL_TEACHERS_DATA: FullTeacherInfo[] = [
    ...TOP_CONTRIBUTING_TEACHERS_DATA,
    ...Array.from({ length: 3475 }, (_, i) => {
        const unit = ALL_UNITS_DATA[Math.floor(Math.random() * ALL_UNITS_DATA.length)];
        return { name: `Giáo viên #${i + 6}`, schoolId: unit.id, schoolName: unit.name, value: Math.floor(Math.random() * 65) + 1 };
    })
].sort((a, b) => b.value - a.value);


type Tab = 'overview' | 'analysis' | 'leaderboard';
type TeacherSortKey = 'name' | 'schoolName' | 'value';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  // Signals for data
  statCards = signal<StatCard[]>(STAT_CARDS_DATA);
  approvalStatus = signal<ApprovalStatus[]>(APPROVAL_STATUS_DATA);
  detailedContributions = signal<MonthlyContributionDetail[]>(DETAILED_CONTRIBUTIONS_DATA);
  materialsBySubject = signal<DataPoint[]>(MATERIALS_BY_SUBJECT_DATA);
  materialsByGrade = signal<DataPoint[]>(MATERIALS_BY_GRADE_DATA);
  topUnits = signal<UnitLeaderboardItem[]>(TOP_CONTRIBUTING_UNITS_DATA);
  topTeachers = signal<FullTeacherInfo[]>(TOP_CONTRIBUTING_TEACHERS_DATA);
  allUnits = signal<UnitLeaderboardItem[]>(ALL_UNITS_DATA);
  allTeachers = signal<FullTeacherInfo[]>(ALL_TEACHERS_DATA);
  
  // Signal for UI state
  selectedTab = signal<Tab>('overview');
  mainView = signal<MainView>('home');
  hoveredStatus = signal<ApprovalStatus['status'] | null>(null);
  unitSearchQuery = signal<string>('');
  teacherSearchQuery = signal<string>('');
  teacherSortConfig = signal<{ key: TeacherSortKey, direction: 'asc' | 'desc' }>({ key: 'value', direction: 'desc' });

  // Computed signals for search/filter
  filteredUnits = computed(() => {
    const query = this.unitSearchQuery().toLowerCase();
    if (!query) return this.allUnits();
    return this.allUnits().filter(unit => 
        unit.name.toLowerCase().includes(query) || 
        unit.id.includes(query)
    );
  });

  sortedAndFilteredTeachers = computed(() => {
    const query = this.teacherSearchQuery().toLowerCase();
    const { key, direction } = this.teacherSortConfig();

    let teachers = this.allTeachers();

    // Filter
    if (query) {
      teachers = teachers.filter(teacher =>
        teacher.name.toLowerCase().includes(query) ||
        teacher.schoolId.includes(query) ||
        teacher.schoolName.toLowerCase().includes(query)
      );
    }

    // Sort
    return [...teachers].sort((a, b) => {
      const valA = a[key];
      const valB = b[key];
      let comparison = 0;

      if (typeof valA === 'number' && typeof valB === 'number') {
        comparison = valA - valB;
      } else {
        comparison = String(valA).localeCompare(String(valB));
      }

      return direction === 'asc' ? comparison : -comparison;
    });
  });

  // Computed signals for chart calculations
  contributionsOverTime = computed(() => 
    this.detailedContributions().map(month => ({ label: month.label, value: month.total }))
  );
  totalMaterials = computed(() => this.approvalStatus().reduce((acc, curr) => acc + curr.count, 0));
  maxSubjectValue = computed(() => Math.max(...this.materialsBySubject().map(s => s.value)));
  maxGradeValue = computed(() => Math.max(...this.materialsByGrade().map(s => s.value)));
  maxContributionValue = computed(() => {
    const values = this.contributionsOverTime().map(item => item.value);
    if (values.length === 0) return 100;
    const max = Math.max(...values);
    return Math.ceil(max / 100) * 100;
  });

  donutChartSegments = computed(() => {
    const total = this.totalMaterials();
    if (total === 0) return [];

    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const colors: {[key in ApprovalStatus['status']]: string} = { 'Approved': '#10B981', 'Pending': '#F59E0B', 'Rejected': '#EF4444' };
    let accumulatedPercentage = 0;

    return this.approvalStatus().map(status => {
        const percentage = (status.count / total) * 100;
        const dashLength = (percentage / 100) * circumference;
        const rotation = accumulatedPercentage * 3.6;
        accumulatedPercentage += percentage;
        return {
          ...status,
          strokeDashArray: `${dashLength} ${circumference}`,
          transform: `rotate(${rotation}, 50, 50)`,
          color: colors[status.status]
        };
      });
  });

  donutDisplayText = computed(() => {
    const hovered = this.hoveredStatus();
    if (hovered) {
      const statusData = this.approvalStatus().find(s => s.status === hovered);
      return { value: statusData?.count ?? 0, label: this.getVietnameseStatus(hovered) };
    }
    return { value: this.totalMaterials(), label: 'Tổng cộng' };
  });
  
  // Line Chart Computed Signals
  lineChartPoints = computed(() => {
    const data = this.contributionsOverTime();
    const maxVal = this.maxContributionValue();
    if (!data.length || maxVal === 0) return [];
    return data.map((item, index) => ({ ...item, x: (index / (data.length - 1)) * 100, y: 98 - (item.value / maxVal) * 96 }));
  });

  lineChartPath = computed(() => {
    const points = this.lineChartPoints();
    if (points.length < 2) return '';
    return points.map((p, i) => (i === 0 ? 'M' : 'L') + `${p.x},${p.y}`).join(' ');
  });

  areaChartPath = computed(() => {
    const linePath = this.lineChartPath();
    const points = this.lineChartPoints();
    if (!linePath || points.length < 2) return '';
    return `${linePath} L ${points[points.length - 1].x},100 L ${points[0].x},100 Z`;
  });

  // --- Methods ---
  selectTab(tab: Tab): void { this.selectedTab.set(tab); }
  selectView(view: MainView): void { this.mainView.set(view); }
  showDashboard(): void { this.mainView.set('dashboard'); }
  goToHome(): void { this.mainView.set('home'); }
  onDonutLegendEnter(status: ApprovalStatus['status']): void { this.hoveredStatus.set(status); }
  onDonutLegendLeave(): void { this.hoveredStatus.set(null); }

  onSearch(event: Event, type: 'teacher' | 'unit'): void {
    const input = event.target as HTMLInputElement;
    if (type === 'teacher') this.teacherSearchQuery.set(input.value);
    else this.unitSearchQuery.set(input.value);
  }

  sortTeachers(key: TeacherSortKey): void {
    const currentConfig = this.teacherSortConfig();
    if (currentConfig.key === key) {
      this.teacherSortConfig.update(config => ({ ...config, direction: config.direction === 'asc' ? 'desc' : 'asc' }));
    } else {
      this.teacherSortConfig.set({ key, direction: key === 'value' ? 'desc' : 'asc' });
    }
  }

  getVietnameseStatus(status: ApprovalStatus['status']): string {
    switch (status) {
      case 'Approved': return 'Đã duyệt';
      case 'Pending': return 'Chờ duyệt';
      case 'Rejected': return 'Bị từ chối';
    }
  }
}