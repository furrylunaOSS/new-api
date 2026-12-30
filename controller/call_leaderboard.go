package controller

import (
	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"
	"github.com/gin-gonic/gin"
)

func GetCallLeaderboard(c *gin.Context) {
	period := c.DefaultQuery("period", "today")
	entries, err := model.GetMaskedCallLeaderboard(period)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, entries)
}

func GetDailyRebateSummary(c *gin.Context) {
	summary, err := model.GetDailyRebateSummary()
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, summary)
}
