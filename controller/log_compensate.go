package controller

import (
	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"
	"github.com/gin-gonic/gin"
)

// GetUserEmptyReplyStatus 查询当前登录用户的待补偿空回日志与历史补偿统计（GET /api/user/empty-reply/status）
func GetUserEmptyReplyStatus(c *gin.Context) {
	status, err := model.GetUserEmptyReplyCompensationStatus(c.GetInt("id"))
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, status)
}

// CompensateUserEmptyReplies 用户自助补回本人近7天内的空回扣费（POST /api/user/empty-reply/compensate）
func CompensateUserEmptyReplies(c *gin.Context) {
	var req struct {
		LogIds []int `json:"log_ids"`
	}
	_ = c.ShouldBindJSON(&req)

	result, err := model.CompensateUserEmptyReplies(c.GetInt("id"), req.LogIds)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, result)
}

// PreviewEmptyReplyCompensation 管理员预览全站待补偿空回日志数量与总额度（GET /api/log/compensate-empty/preview）
func PreviewEmptyReplyCompensation(c *gin.Context) {
	count, quota, err := model.PreviewAllEmptyReplyCompensation()
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, gin.H{
		"count": count,
		"quota": quota,
	})
}

// CompensateEmptyReplies 管理员批量执行全站空回补额度（POST /api/log/compensate-empty）
func CompensateEmptyReplies(c *gin.Context) {
	result, err := model.CompensateAllEmptyReplies()
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, result)
}
