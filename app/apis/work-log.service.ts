import { http } from '~/apis/http';
import type {
	MessageResponse,
	MonthlyReport,
	OrganizationByReport,
	PaginatedResponse,
	PaginationDto,
	WorkLog,
	WorkLogShare,
	WorkLogShareView,
} from '~/types';

// ---------------------------------------------------------------------------
// Request DTOs
// ---------------------------------------------------------------------------

export interface CreateWorkLogDto {
	organizationId: string;
	checkIn: string; // ISO 8601
	checkOut?: string; // ISO 8601, null khi chỉ check-in
	note?: string;
	/** Bỏ qua khấu trừ nghỉ trưa (làm xuyên trưa hoặc chỉ 1 buổi) */
	skipLunchBreak?: boolean;
}

export interface UpdateWorkLogDto {
	/** Các phiên vào/ra trong ngày; checkOut bỏ trống = phiên đang mở */
	items?: { checkIn: string; checkOut?: string }[];
	note?: string;
	/** Bỏ qua khấu trừ nghỉ trưa (làm xuyên trưa hoặc chỉ 1 buổi) */
	skipLunchBreak?: boolean;
}

export interface ClockDto {
	organizationId: string;
	note?: string;
}

export interface SearchWorkLogDto extends PaginationDto {
	keyword?: string;
	month?: number; // 1–12
	year?: number;
	organizationId?: string;
}

export interface MonthlyReportParams {
	month: number; // 1–12
	year: number;
	organizationId?: string;
}

export interface OrgReportDto {
	organizationId: string;
	month: number; // 1–12
	year: number;
}

export interface CreateShareDto {
	month?: number; // bỏ trống -> BE dùng tháng hiện tại
	year: number;
	organizationId?: string;
	label?: string;
	expiresAt?: string;
}

// ---------------------------------------------------------------------------
// WorkLogService
// ---------------------------------------------------------------------------

export class WorkLogService {
	/**
	 * Tạo bản ghi chấm công cho ngày hiện tại.
	 * Mỗi (account, organization, date) chỉ được tạo một lần.
	 */
	static create(dto: CreateWorkLogDto): Promise<WorkLog> {
		return http.post<WorkLog>('/work-log', { json: dto });
	}

	/**
	 * Check-in nhanh: lần đầu/ngày tạo log mới, lần sau push thêm phiên (OT/làm bù).
	 * Response không đồng nhất (full WorkLog hoặc { message }) -> luôn refetch sau đó.
	 */
	static clockCheckIn(dto: ClockDto): Promise<WorkLog | MessageResponse> {
		return http.post<WorkLog | MessageResponse>('/clock/check-in', {
			json: dto,
		});
	}

	/**
	 * Check-out nhanh: đóng phiên cuối, BE tính lại giờ. Refetch để lấy log mới.
	 */
	static clockCheckOut(dto: ClockDto): Promise<MessageResponse> {
		return http.patch<MessageResponse>('/clock/check-out', { json: dto });
	}

	/**
	 * Tìm kiếm / phân trang bản ghi chấm công của người dùng hiện tại.
	 */
	static search(dto: SearchWorkLogDto): Promise<PaginatedResponse<WorkLog>> {
		return http.post<PaginatedResponse<WorkLog>>('/work-log/search', {
			json: dto,
		});
	}

	/**
	 * Lấy báo cáo tháng cho người dùng hiện tại.
	 * Tùy chọn lọc theo tổ chức.
	 */
	static getMonthlyReport(params: MonthlyReportParams): Promise<MonthlyReport> {
		return http.get<MonthlyReport>('/work-log/monthly-report', {
			params: params as unknown as Record<
				string,
				string | number | boolean | undefined | null
			>,
		});
	}

	/**
	 * Lấy báo cáo chấm công theo từng thành viên trong tổ chức.
	 */
	static getByOrganization(dto: OrgReportDto): Promise<OrganizationByReport> {
		return http.post<OrganizationByReport>('/work-log/by-organization', {
			json: dto,
		});
	}

	/**
	 * Lấy chi tiết một bản ghi chấm công.
	 */
	static getById(id: string): Promise<WorkLog> {
		return http.get<WorkLog>(`/work-log/${id}/detail`);
	}

	/**
	 * Cập nhật bản ghi chấm công. Giờ làm được tính lại tự động từ checkIn/checkOut.
	 */
	static update(id: string, dto: UpdateWorkLogDto): Promise<MessageResponse> {
		return http.patch<MessageResponse>(`/work-log/${id}`, {
			json: { ...dto, note: dto.note ?? '' },
		});
	}

	/**
	 * Xoá bản ghi chấm công.
	 */
	static deleteById(id: string): Promise<MessageResponse> {
		return http.delete<MessageResponse>(`/work-log/${id}/delete`);
	}

	// -----------------------------------------------------------------------
	// Share
	// -----------------------------------------------------------------------

	/**
	 * Tạo link chia sẻ báo cáo tháng.
	 */
	static createShare(dto: CreateShareDto): Promise<WorkLogShare> {
		return http.post<WorkLogShare>('/work-log/share', { json: dto });
	}

	/**
	 * Lấy danh sách tất cả link chia sẻ của người dùng hiện tại.
	 */
	static getShares(): Promise<WorkLogShare[]> {
		return http.get<WorkLogShare[]>('/work-log/share');
	}

	/**
	 * Thu hồi link chia sẻ theo id.
	 */
	static revokeShare(id: string): Promise<MessageResponse> {
		return http.delete<MessageResponse>(`/work-log/share/${id}/delete`);
	}

	/**
	 * Xem báo cáo qua link chia sẻ — không yêu cầu đăng nhập.
	 */
	static viewShare(
		token: string,
		params?: { month?: number },
	): Promise<WorkLogShareView> {
		return http.get<WorkLogShareView>(`/work-log/share/${token}/view`, {
			params,
		});
	}
}
